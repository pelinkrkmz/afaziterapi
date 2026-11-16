// Terapist hesabı: kayıt (davet koduyla), giriş, çıkış, şifre değiştirme, hesabı silme.
import { sarmala, sorgu, govde, yanit, hata, oturumAc, oturumKapat, terapistAktif, sifreOzet, sifreDogru, ipAl, denemeSiniri, denemeYaz, metin, yeniKod } from "./_lib/ortak.js";

const kodGerekli = () => !!process.env.KAYIT_KODU;
async function yeniTerapistKodu() { for (;;) { const k = "T-" + yeniKod().replace("-", "").slice(0, 6); if (!(await sorgu("SELECT 1 FROM terapist WHERE kod=$1", [k])).length) return k; } }

export default sarmala(async (req, res) => {
  if (req.method === "GET") {
    const o = await terapistAktif(req); if (!o) return yanit(res, 200, { terapist: null, kayitKoduGerekli: kodGerekli() });
    const r = await sorgu("SELECT id, ad, eposta, kod FROM terapist WHERE id=$1", [o.tid]);
    return yanit(res, 200, { terapist: r[0] || null, kayitKoduGerekli: kodGerekli() });
  }
  if (req.method !== "POST") return hata(res, 405, "Desteklenmeyen istek");
  const g = await govde(req), islem = g.islem, ip = ipAl(req);

  if (islem === "cikis") return yanit(res, 200, { tamam: true }, [oturumKapat("at_t")]);

  if (islem === "sifre" || islem === "hesapSil") {
    const o = await terapistAktif(req); if (!o) return hata(res, 401, "Oturum kapandı. Tekrar giriş yapın.");
    if (await denemeSiniri("t:" + ip, 20, 15)) return hata(res, 429, "Çok fazla deneme yapıldı. 15 dakika sonra tekrar deneyin.");
    const t = (await sorgu("SELECT * FROM terapist WHERE id=$1", [o.tid]))[0];
    if (!t) return hata(res, 401, "Hesap bulunamadı.");
    if (!sifreDogru(String(g.sifre || ""), t.sifre)) { await denemeYaz("t:" + ip); return hata(res, 401, "Mevcut şifre yanlış."); }
    if (islem === "sifre") {
      const yeni = String(g.yeni || "");
      if (yeni.length < 10) return hata(res, 400, "Yeni şifre en az 10 karakter olmalı.");
      const r2 = await sorgu("UPDATE terapist SET sifre=$1, surum = surum + 1 WHERE id=$2 RETURNING surum", [sifreOzet(yeni), t.id]);
      return yanit(res, 200, { tamam: true }, [oturumAc("at_t", { tid: t.id, s: r2[0].surum }, 7)]);
    }
    // Üyelerin hesapları ve sonuçları kendilerine aittir: silinmez, yalnızca bağlantı, ödevler, yorumlar ve terapist notları kaldırılır.
    await sorgu("DELETE FROM atama WHERE hasta_id IN (SELECT id FROM hasta WHERE terapist_id=$1)", [t.id]);
    await sorgu("UPDATE sonuc SET yorum=NULL, yorum_tarih=NULL WHERE hasta_id IN (SELECT id FROM hasta WHERE terapist_id=$1)", [t.id]);
    await sorgu("UPDATE hasta SET terapist_id=NULL, notlar=NULL WHERE terapist_id=$1", [t.id]);
    await sorgu("DELETE FROM terapist WHERE id=$1", [t.id]);
    return yanit(res, 200, { tamam: true }, [oturumKapat("at_t")]);
  }

  if (islem === "kayit") {
    if (await denemeSiniri("tk:" + ip, 10, 60)) return hata(res, 429, "Çok fazla deneme yapıldı. Daha sonra tekrar deneyin.");
    await denemeYaz("tk:" + ip);
    const ad = metin(g.ad, 80), eposta = metin(g.eposta, 120).toLowerCase(), sifre = String(g.sifre || "");
    if (kodGerekli() && String(g.kayitKodu || "").trim().toUpperCase() !== process.env.KAYIT_KODU.toUpperCase()) return hata(res, 403, "Davet kodu yanlış. Kodu site yöneticisinden alın.");
    if (!ad) return hata(res, 400, "Adınızı yazın.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(eposta)) return hata(res, 400, "Geçerli bir e-posta yazın.");
    if (sifre.length < 10) return hata(res, 400, "Şifre en az 10 karakter olmalı.");
    if (!g.kosullar) return hata(res, 400, "Aydınlatma metnini onaylayın.");
    if ((await sorgu("SELECT 1 FROM terapist WHERE eposta=$1", [eposta])).length) return hata(res, 409, "Bu e-posta ile bir hesap var. Giriş yapın.");
    const r = await sorgu("INSERT INTO terapist (eposta, ad, sifre, kod) VALUES ($1,$2,$3,$4) RETURNING id, ad, eposta, kod", [eposta, ad, sifreOzet(sifre), await yeniTerapistKodu()]);
    return yanit(res, 200, { terapist: r[0] }, [oturumAc("at_t", { tid: r[0].id, s: 0 }, 7), oturumKapat("at_h")]);
  }

  if (islem === "giris") {
    const eposta = metin(g.eposta, 120).toLowerCase(), sifre = String(g.sifre || "");
    if (await denemeSiniri("t:" + ip, 20, 15)) return hata(res, 429, "Çok fazla deneme yapıldı. 15 dakika sonra tekrar deneyin.");
    const t = (await sorgu("SELECT * FROM terapist WHERE eposta=$1", [eposta]))[0];
    if (t && t.kilit && new Date(t.kilit) > new Date()) return hata(res, 429, "Hesap geçici olarak kilitlendi. 15 dakika sonra tekrar deneyin.");
    if (!t || !sifreDogru(sifre, t.sifre)) {
      await denemeYaz("t:" + ip);
      if (t) await sorgu("UPDATE terapist SET hatali = hatali + 1, kilit = CASE WHEN hatali + 1 >= 8 THEN now() + interval '15 minutes' ELSE kilit END WHERE id=$1", [t.id]);
      return hata(res, 401, "E-posta ya da şifre yanlış.");
    }
    await sorgu("UPDATE terapist SET hatali=0, kilit=NULL WHERE id=$1", [t.id]);
    return yanit(res, 200, { terapist: { id: t.id, ad: t.ad, eposta: t.eposta, kod: t.kod } }, [oturumAc("at_t", { tid: t.id, s: t.surum || 0 }, 7), oturumKapat("at_h")]);
  }
  return hata(res, 400, "Bilinmeyen işlem");
});
