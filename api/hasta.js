// Hasta tarafı: kodla giriş, atanmış etkinlikleri alma, sonuçları sessizce kaydetme, çıkış.
import { sarmala, sorgu, govde, yanit, hata, oturumAc, oturumKapat, hastaOturum, ipAl, denemeSiniri, denemeYaz, ETKINLIKLER, SEVIYELER } from "./_lib/ortak.js";

const sayi = (x, max) => { const n = parseInt(x, 10); return isNaN(n) || n < 0 ? 0 : Math.min(n, max); };

export default sarmala(async (req, res) => {
  if (req.method === "GET") {
    const o = hastaOturum(req); if (!o) return yanit(res, 200, { hasta: null });
    const h = await sorgu("SELECT id, rumuz FROM hasta WHERE id=$1", [o.hid]);
    if (!h.length) return yanit(res, 200, { hasta: null }, [oturumKapat("at_h")]);
    const atama = await sorgu(`SELECT etkinlik, seviye, ilerle FROM atama WHERE hasta_id=$1 AND (bitis IS NULL OR bitis >= current_date) ORDER BY etkinlik`, [o.hid]);
    // Otomatik ilerleme (yalnızca sistemin puanladığı oturumlar): atanan seviyede %80 ve üstü başarıyla biten her oturum bir üst seviyeyi açar (en çok Zor).
    const SV = ["kolay", "orta", "zor"];
    for (const a of atama) {
      if (!a.ilerle) { delete a.ilerle; continue; }
      const ss = await sorgu("SELECT seviye, alinan, beklenen FROM sonuc WHERE hasta_id=$1 AND etkinlik=$2 AND beklenen > 0 AND oz = 0 ORDER BY tarih", [o.hid, a.etkinlik]);
      let L = SV.indexOf(a.seviye);
      for (const s of ss) if (SV.indexOf(s.seviye) === L && s.alinan / s.beklenen >= 0.8 && L < 2) L++;
      a.seviye = SV[L]; delete a.ilerle;
    }
    return yanit(res, 200, { hasta: { rumuz: h[0].rumuz }, atama });
  }
  if (req.method !== "POST") return hata(res, 405, "Desteklenmeyen istek");
  const g = await govde(req);
  if (g.islem === "cikis") return yanit(res, 200, { tamam: true }, [oturumKapat("at_h")]);

  if (g.islem === "giris") {
    const ip = ipAl(req);
    if (await denemeSiniri("h:" + ip, 15, 15)) return hata(res, 429, "Çok fazla deneme yapıldı. Biraz sonra tekrar deneyin.");
    const kod = String(g.kod || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    const bicimli = kod.length === 8 ? kod.slice(0, 4) + "-" + kod.slice(4) : "";
    const r = bicimli ? await sorgu("SELECT id, rumuz FROM hasta WHERE kod=$1", [bicimli]) : [];
    if (!r.length) { await denemeYaz("h:" + ip); return hata(res, 401, "Kod bulunamadı. Terapistinizin verdiği kodu kontrol edin."); }
    return yanit(res, 200, { hasta: { rumuz: r[0].rumuz } }, [oturumAc("at_h", { hid: r[0].id }, 30)]);
  }

  if (g.islem === "sonuc") {
    const o = hastaOturum(req); if (!o) return hata(res, 401, "Oturum kapandı.");
    if (!ETKINLIKLER.has(g.etkinlik) || !SEVIYELER.has(g.seviye)) return hata(res, 400, "Geçersiz sonuç.");
    const d = sayi(g.d, 500), e = sayi(g.e, 500), y = sayi(g.y, 500), yy = sayi(g.yy, 500), madde = sayi(g.madde, 500);
    const oz = sayi(g.oz, 500);
    const ayrinti = Array.isArray(g.ayrinti) ? g.ayrinti.slice(0, 200).map(x => ({ m: String(x.m || "").slice(0, 80), p: ["D","E","Y","YY"].includes(x.p) ? x.p : null, i: sayi(x.i, 9), oz: !!x.oz })) : null;
    const son = await sorgu("SELECT 1 FROM sonuc WHERE hasta_id=$1 AND etkinlik=$2 AND seviye=$3 AND d=$4 AND e=$5 AND y=$6 AND yy=$7 AND tarih > now() - interval '10 seconds'", [o.hid, g.etkinlik, g.seviye, d, e, y, yy]);
    if (son.length) return yanit(res, 200, { tamam: true });           // çift gönderimi engelle
    await sorgu(`INSERT INTO sonuc (hasta_id, etkinlik, seviye, madde, d, e, y, yy, alinan, beklenen, sure_sn, ayrinti, oz)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [o.hid, g.etkinlik, g.seviye, madde, d, e, y, yy, d * 2 + e, (d + e + y + yy) * 2, sayi(g.sure, 36000), ayrinti ? JSON.stringify(ayrinti) : null, oz]);
    return yanit(res, 200, { tamam: true });
  }
  return hata(res, 400, "Bilinmeyen işlem");
});
