// Hasta tarafı: kodla giriş, atanmış etkinlikleri alma, sonuçları sessizce kaydetme, çıkış.
import { sarmala, sorgu, govde, yanit, hata, oturumAc, oturumKapat, hastaAktif, ipAl, denemeSiniri, denemeYaz, sonucKaydet, simdikiSeviye } from "./_lib/ortak.js";


export default sarmala(async (req, res) => {
  if (req.method === "GET") {
    const ha = await hastaAktif(req); if (!ha) return yanit(res, 200, { hasta: null }, [oturumKapat("at_h")]);
    const o = { hid: ha.id }, h = [ha];
    const atama = await sorgu(`SELECT etkinlik, seviye, ilerle FROM atama WHERE hasta_id=$1 AND (bitis IS NULL OR bitis >= current_date) ORDER BY etkinlik`, [o.hid]);
    for (const a of atama) { a.seviye = await simdikiSeviye(o.hid, a); delete a.ilerle; }
    // Hastanın kendi istatistikleri için son oturumları (yalnızca kendi verisi)
    const gecmis = await sorgu(`SELECT etkinlik, seviye, madde, d, e, y, yy, tarih FROM sonuc WHERE hasta_id=$1 ORDER BY tarih DESC LIMIT 200`, [o.hid]);
    return yanit(res, 200, { hasta: { rumuz: h[0].rumuz }, atama, gecmis });
  }
  if (req.method !== "POST") return hata(res, 405, "Desteklenmeyen istek");
  const g = await govde(req);
  if (g.islem === "cikis") return yanit(res, 200, { tamam: true }, [oturumKapat("at_h")]);

  if (g.islem === "giris") {
    const ip = ipAl(req);
    if (await denemeSiniri("h:" + ip, 15, 15)) return hata(res, 429, "Çok fazla deneme yapıldı. Biraz sonra tekrar deneyin.");
    const kod = String(g.kod || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    const bicimli = kod.length === 8 ? kod.slice(0, 4) + "-" + kod.slice(4) : "";
    const r = bicimli ? await sorgu("SELECT id, rumuz, kod FROM hasta WHERE kod=$1", [bicimli]) : [];
    if (!r.length) { await denemeYaz("h:" + ip); return hata(res, 401, "Kod bulunamadı. Terapistinizin verdiği kodu kontrol edin."); }
    return yanit(res, 200, { hasta: { rumuz: r[0].rumuz } }, [oturumAc("at_h", { hid: r[0].id, k: r[0].kod }, 30)]);
  }

  if (g.islem === "sonuc") {
    const ha = await hastaAktif(req); if (!ha) return hata(res, 401, "Oturum kapandı.");
    if (!(await sonucKaydet(ha.id, g, "hasta"))) return hata(res, 400, "Geçersiz sonuç.");
    return yanit(res, 200, { tamam: true });
  }
  return hata(res, 400, "Bilinmeyen işlem");
});
