// Terapist hesabı: kayıt, giriş, çıkış, oturum bilgisi.
import { sarmala, sorgu, govde, yanit, hata, oturumAc, oturumKapat, terapistAktif, sifreOzet, sifreDogru, ipAl, denemeSiniri, denemeYaz, metin } from "./_lib/ortak.js";

export default sarmala(async (req, res) => {
  if (req.method === "GET") {
    const o = await terapistAktif(req); if (!o) return yanit(res, 200, { terapist: null, kayitKoduGerekli: !!process.env.KAYIT_KODU });
    const r = await sorgu("SELECT id, ad, eposta FROM terapist WHERE id=$1", [o.tid]);
    return yanit(res, 200, { terapist: r[0] || null, kayitKoduGerekli: !!process.env.KAYIT_KODU });
  }
  if (req.method !== "POST") return hata(res, 405, "Desteklenmeyen istek");
  const g = await govde(req); const islem = g.islem;
  if (islem === "cikis") return yanit(res, 200, { tamam: true }, [oturumKapat("at_t")]);

  // Oturum gerektiren hesap işlemleri: şifre değiştirme, hesabı silme
  if (islem === "sifre" || islem === "hesapSil") {
    const o = await terapistAktif(req); if (!o) return hata(res, 401, "Oturum kapandı. Tekrar giriş yapın.");
    const ip = ipAl(req);
    if (await denemeSiniri("t:" + ip, 20, 15)) return hata(res, 429, "Çok fazla deneme yapıldı. 15 dakika sonra tekrar deneyin.");
    const r = await sorgu("SELECT * FROM terapist WHERE id=$1", [o.tid]); const t = r[0];
    if (!t) return hata(res, 401, "Hesap bulunamadı.");
    if (!sifreDogru(String(g.sifre || ""), t.sifre)) { await denemeYaz("t:" + ip); return hata(res, 401, "Mevcut şifre yanlış."); }
    if (islem === "sifre") {
      const yeni = String(g.yeni || "");
      if (yeni.length < 10) return hata(res, 400, "Yeni şifre en az 10 karakter olmalı.");
      const r2 = await sorgu("UPDATE terapist SET sifre=$1, surum = surum + 1 WHERE id=$2 RETURNING surum", [sifreOzet(yeni), t.id]);
      // diğer cihazlardaki oturumlar kapanır, bu cihaz yeni oturumla devam eder
      return yanit(res, 200, { tamam: true }, [oturumAc("at_t", { tid: t.id, s: r2[0].surum }, 7)]);
    }
    await sorgu("DELETE FROM terapist WHERE id=$1", [t.id]);          // hastalar, atamalar ve sonuçlar da silinir
    return yanit(res, 200, { tamam: true }, [oturumKapat("at_t")]);
  }

  const eposta = metin(g.eposta, 120).toLowerCase(), sifre = String(g.sifre || "");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(eposta)) return hata(res, 400, "Geçerli bir e-posta yazın.");
  const ip = ipAl(req);
  if (await denemeSiniri("t:" + ip, 20, 15)) return hata(res, 429, "Çok fazla deneme yapıldı. 15 dakika sonra tekrar deneyin.");

  if (islem === "kayit") {
    const ad = metin(g.ad, 80);
    if (!ad) return hata(res, 400, "Adınızı yazın.");
    if (sifre.length < 10) return hata(res, 400, "Şifre en az 10 karakter olmalı.");
    if (!g.kosullar) return hata(res, 400, "Devam etmek için aydınlatma metnini onaylayın.");
    if (process.env.KAYIT_KODU && String(g.kayitKodu || "").trim().toUpperCase() !== process.env.KAYIT_KODU.toUpperCase()) { await denemeYaz("t:" + ip); return hata(res, 403, "Davet kodu yanlış. Kodu site yöneticisinden alın."); }
    const var_ = await sorgu("SELECT 1 FROM terapist WHERE eposta=$1", [eposta]);
    if (var_.length) { await denemeYaz("t:" + ip); return hata(res, 409, "Bu e-postayla bir hesap var. Giriş yapın."); }
    const r = await sorgu("INSERT INTO terapist (eposta, ad, sifre) VALUES ($1,$2,$3) RETURNING id, ad, eposta", [eposta, ad, sifreOzet(sifre)]);
    return yanit(res, 200, { terapist: r[0] }, [oturumAc("at_t", { tid: r[0].id, s: 0 }, 7)]);
  }
  if (islem === "giris") {
    const r = await sorgu("SELECT * FROM terapist WHERE eposta=$1", [eposta]);
    const t = r[0];
    if (t && t.kilit && new Date(t.kilit) > new Date()) return hata(res, 429, "Hesap çok fazla hatalı deneme yüzünden 15 dakika kilitlendi.");
    if (!t || !sifreDogru(sifre, t.sifre)) {
      await denemeYaz("t:" + ip);
      if (t) await sorgu("UPDATE terapist SET hatali = hatali + 1, kilit = CASE WHEN hatali + 1 >= 8 THEN now() + interval '15 minutes' ELSE kilit END WHERE id=$1", [t.id]);
      return hata(res, 401, "E-posta ya da şifre yanlış.");
    }
    await sorgu("UPDATE terapist SET hatali=0, kilit=NULL WHERE id=$1", [t.id]);
    return yanit(res, 200, { terapist: { id: t.id, ad: t.ad, eposta: t.eposta } }, [oturumAc("at_t", { tid: t.id, s: t.surum || 0 }, 7)]);
  }
  return hata(res, 400, "Bilinmeyen işlem");
});
