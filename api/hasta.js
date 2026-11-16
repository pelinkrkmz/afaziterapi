// Üye hesabı: kayıt, giriş, çıkış, sonuç kaydı, kişisel sayfa verisi, terapiste bağlanma/ayrılma, şifre, hesabı silme.
// Üye yalnızca kendi verisini görür.
import { sarmala, sorgu, govde, yanit, hata, oturumAc, oturumKapat, hastaAktif, sifreOzet, sifreDogru, ipAl, denemeSiniri, denemeYaz, sonucKaydet, simdikiSeviye, yeniKod } from "./_lib/ortak.js";

const KULLANICI = /^[a-z0-9çğıöşü._-]{3,20}$/;
const kullaniciAdi = x => String(x || "").trim().toLocaleLowerCase("tr");
const ac = h => oturumAc("at_h", { hid: h.id, s: h.surum || 0 }, 30);
async function terapistBul(kod) { const k = String(kod || "").trim().toUpperCase(); if (!k) return null; return (await sorgu("SELECT id, ad FROM terapist WHERE kod=$1", [k]))[0] || null; }
async function benzersizKod() { for (;;) { const k = yeniKod(); if (!(await sorgu("SELECT 1 FROM hasta WHERE kod=$1", [k])).length) return k; } }

export default sarmala(async (req, res) => {
  if (req.method === "GET") {
    const h = await hastaAktif(req); if (!h) return yanit(res, 200, { uye: null }, [oturumKapat("at_h")]);
    const t = h.terapist_id ? (await sorgu("SELECT ad FROM terapist WHERE id=$1", [h.terapist_id]))[0] : null;
    const atama = t ? await sorgu("SELECT etkinlik, seviye, ilerle FROM atama WHERE hasta_id=$1 ORDER BY etkinlik", [h.id]) : [];
    for (const a of atama) { a.seviye = await simdikiSeviye(h.id, a); delete a.ilerle; }
    const gecmis = await sorgu(`SELECT id, etkinlik, seviye, madde, d, e, y, yy, alinan, beklenen, sure_sn, tarih, yorum FROM sonuc WHERE hasta_id=$1 ORDER BY tarih DESC LIMIT 300`, [h.id]);
    return yanit(res, 200, { uye: { no: h.id, kullanici: h.rumuz, terapist: t ? t.ad : null }, atama, gecmis });
  }
  if (req.method !== "POST") return hata(res, 405, "Desteklenmeyen istek");
  const g = await govde(req), ip = ipAl(req);

  if (g.islem === "cikis") return yanit(res, 200, { tamam: true }, [oturumKapat("at_h")]);

  if (g.islem === "kayit") {
    if (await denemeSiniri("hk:" + ip, 8, 60)) return hata(res, 429, "Bu ağdan çok fazla hesap açıldı. Daha sonra tekrar deneyin.");
    const ad = String(g.kullanici || "").trim(), k = kullaniciAdi(ad), sifre = String(g.sifre || "");
    if (!KULLANICI.test(k)) return hata(res, 400, "Kullanıcı adı 3-20 karakter olmalı; yalnızca harf, rakam, nokta, tire kullanın (boşluk olmaz).");
    if (sifre.length < 6) return hata(res, 400, "Şifre en az 6 karakter olmalı.");
    if (!g.riza) return hata(res, 400, "Aydınlatma metnini okuyup onay kutusunu işaretleyin.");
    let t = null;
    if (String(g.terapistKodu || "").trim()) { t = await terapistBul(g.terapistKodu); if (!t) return hata(res, 400, "Terapist kodu bulunamadı. Kodu kontrol edin ya da boş bırakın."); }
    if ((await sorgu("SELECT 1 FROM hasta WHERE kullanici=$1", [k])).length) return hata(res, 409, "Bu kullanıcı adı alınmış. Başka bir ad deneyin.");
    await denemeYaz("hk:" + ip);
    const r = await sorgu("INSERT INTO hasta (terapist_id, rumuz, kullanici, sifre, kod, riza_tarihi, afazi) VALUES ($1,$2,$3,$4,$5, now(), 'Belirlenmedi') RETURNING id, surum",
      [t ? t.id : null, ad.slice(0, 20), k, sifreOzet(sifre), await benzersizKod()]);
    return yanit(res, 200, { tamam: true }, [ac(r[0]), oturumKapat("at_t")]);
  }

  if (g.islem === "giris") {
    const k = kullaniciAdi(g.kullanici), sifre = String(g.sifre || "");
    if (await denemeSiniri("h:" + ip, 20, 15)) return hata(res, 429, "Çok fazla deneme yapıldı. 15 dakika sonra tekrar deneyin.");
    const h = (await sorgu("SELECT * FROM hasta WHERE kullanici=$1", [k]))[0];
    if (h && h.kilit && new Date(h.kilit) > new Date()) return hata(res, 429, "Hesap geçici olarak kilitlendi. 15 dakika sonra tekrar deneyin.");
    if (!h || !h.sifre || !sifreDogru(sifre, h.sifre)) {
      await denemeYaz("h:" + ip);
      if (h) await sorgu("UPDATE hasta SET hatali = hatali + 1, kilit = CASE WHEN hatali + 1 >= 8 THEN now() + interval '15 minutes' ELSE kilit END WHERE id=$1", [h.id]);
      return hata(res, 401, "Kullanıcı adı ya da şifre yanlış.");
    }
    await sorgu("UPDATE hasta SET hatali=0, kilit=NULL WHERE id=$1", [h.id]);
    return yanit(res, 200, { tamam: true }, [ac(h), oturumKapat("at_t")]);
  }

  // --- buradan sonrası oturum ister ---
  const h = await hastaAktif(req); if (!h) return hata(res, 401, "Oturum kapandı. Tekrar giriş yapın.");

  if (g.islem === "sonuc") {
    if (!(await sonucKaydet(h.id, g, "hasta"))) return hata(res, 400, "Geçersiz sonuç.");
    return yanit(res, 200, { tamam: true });
  }
  if (g.islem === "bagla") {
    const t = await terapistBul(g.terapistKodu); if (!t) return hata(res, 400, "Terapist kodu bulunamadı. Kodu kontrol edin.");
    if (!g.riza) return hata(res, 400, "Sonuçlarınızı terapistinizin görmesine onay verin.");
    await sorgu("UPDATE hasta SET terapist_id=$1 WHERE id=$2", [t.id, h.id]);
    return yanit(res, 200, { terapist: t.ad });
  }
  if (g.islem === "ayril") {                       // terapist artık göremez; ödevler, yorumlar ve terapistin notları silinir
    await sorgu("DELETE FROM atama WHERE hasta_id=$1", [h.id]);
    await sorgu("UPDATE sonuc SET yorum=NULL, yorum_tarih=NULL WHERE hasta_id=$1", [h.id]);
    await sorgu("UPDATE hasta SET terapist_id=NULL, notlar=NULL WHERE id=$1", [h.id]);
    return yanit(res, 200, { tamam: true });
  }
  if (g.islem === "sifre" || g.islem === "hesapSil") {
    if (await denemeSiniri("h:" + ip, 20, 15)) return hata(res, 429, "Çok fazla deneme yapıldı. 15 dakika sonra tekrar deneyin.");
    if (!sifreDogru(String(g.sifre || ""), h.sifre)) { await denemeYaz("h:" + ip); return hata(res, 401, "Mevcut şifre yanlış."); }
    if (g.islem === "sifre") {
      const yeni = String(g.yeni || ""); if (yeni.length < 6) return hata(res, 400, "Yeni şifre en az 6 karakter olmalı.");
      const r = await sorgu("UPDATE hasta SET sifre=$1, surum = surum + 1 WHERE id=$2 RETURNING id, surum", [sifreOzet(yeni), h.id]);
      return yanit(res, 200, { tamam: true }, [ac(r[0])]);
    }
    await sorgu("DELETE FROM hasta WHERE id=$1", [h.id]);          // ödevler ve bütün sonuçlar da silinir
    return yanit(res, 200, { tamam: true }, [oturumKapat("at_h")]);
  }
  return hata(res, 400, "Bilinmeyen işlem");
});
