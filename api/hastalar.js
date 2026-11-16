// Terapistin üyeleri: liste, sonuçlar, ödev atama, yorum ve not, bilgiler, şifre sıfırlama, listeden çıkarma.
// Her sorgu terapist_id ile sınırlanır; terapist yalnızca kendisine bağlanmış üyeleri görür.
import crypto from "node:crypto";
import { sarmala, sorgu, govde, yanit, hata, terapistAktif, metin, ETKINLIKLER, SEVIYELER, AFAZI, simdikiSeviye, sifreOzet } from "./_lib/ortak.js";

async function sahip(tid, hid) { const r = await sorgu("SELECT * FROM hasta WHERE id=$1 AND terapist_id=$2", [hid, tid]); return r[0] || null; }

export default sarmala(async (req, res) => {
  const o = await terapistAktif(req); if (!o) return hata(res, 401, "Oturum kapandı. Tekrar giriş yapın.");
  const tid = o.tid, url = new URL(req.url, "http://x"), hid = parseInt(url.searchParams.get("id") || "0", 10);

  if (req.method === "GET" && !hid) {
    const r = await sorgu(`SELECT h.id, h.rumuz, h.yas, h.afazi,
        (SELECT max(tarih) FROM sonuc s WHERE s.hasta_id=h.id) AS son,
        (SELECT count(*)::int FROM sonuc s WHERE s.hasta_id=h.id) AS calisma,
        (SELECT CASE WHEN sum(beklenen)>0 THEN round(100.0*sum(alinan)/sum(beklenen))::int END FROM sonuc s WHERE s.hasta_id=h.id AND s.tarih > now() - interval '30 days') AS puan,
        (SELECT count(*)::int FROM atama a WHERE a.hasta_id=h.id) AS odev
      FROM hasta h WHERE h.terapist_id=$1 ORDER BY h.rumuz`, [tid]);
    return yanit(res, 200, { uyeler: r, afaziTurleri: AFAZI });
  }
  if (!hid) return hata(res, 400, "Üye seçilmedi.");
  const h = await sahip(tid, hid); if (!h) return hata(res, 404, "Üye bulunamadı.");

  if (req.method === "GET") {
    const atama = await sorgu("SELECT etkinlik, seviye, ilerle FROM atama WHERE hasta_id=$1", [hid]);
    for (const a of atama) a.simdi = await simdikiSeviye(hid, a);
    const sonuc = await sorgu(`SELECT id, etkinlik, seviye, madde, d, e, y, yy, alinan, beklenen, sure_sn, tarih, ayrinti, oz, yorum
      FROM sonuc WHERE hasta_id=$1 ORDER BY tarih DESC LIMIT 500`, [hid]);
    return yanit(res, 200, { uye: { id: h.id, rumuz: h.rumuz, yas: h.yas, afazi: h.afazi, notlar: h.notlar || "", olusturma: h.olusturma }, atama, sonuc, afaziTurleri: AFAZI });
  }

  if (req.method === "DELETE") {                    // üyeyi listeden çıkar: üyenin hesabı ve sonuçları silinmez
    await sorgu("DELETE FROM atama WHERE hasta_id=$1", [hid]);
    await sorgu("UPDATE sonuc SET yorum=NULL, yorum_tarih=NULL WHERE hasta_id=$1", [hid]);
    await sorgu("UPDATE hasta SET terapist_id=NULL, notlar=NULL WHERE id=$1", [hid]);
    return yanit(res, 200, { tamam: true });
  }
  if (req.method !== "PATCH") return hata(res, 405, "Desteklenmeyen istek");
  const g = await govde(req);

  if (g.islem === "atama") {
    const liste = Array.isArray(g.atama) ? g.atama.slice(0, 60) : [];
    for (const a of liste) if (!ETKINLIKLER.has(a.etkinlik) || !SEVIYELER.has(a.seviye)) return hata(res, 400, "Geçersiz ödev.");
    await sorgu("DELETE FROM atama WHERE hasta_id=$1", [hid]);
    for (const a of liste) await sorgu("INSERT INTO atama (hasta_id, etkinlik, seviye, ilerle) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING", [hid, a.etkinlik, a.seviye, !!a.ilerle]);
    return yanit(res, 200, { tamam: true });
  }
  if (g.islem === "yorum") {                        // üyenin de gördüğü, bir çalışma sonucuna yazılan yorum
    const sid = parseInt(g.sonuc, 10), y = metin(g.yorum, 600);
    const r = await sorgu("UPDATE sonuc SET yorum=$1, yorum_tarih=CASE WHEN $1::text IS NULL THEN NULL ELSE now() END WHERE id=$2 AND hasta_id=$3 RETURNING id", [y || null, sid, hid]);
    if (!r.length) return hata(res, 404, "Sonuç bulunamadı.");
    return yanit(res, 200, { tamam: true });
  }
  if (g.islem === "sifreSifirla") {                 // şifresini unutan üye için geçici şifre
    const gecici = crypto.randomBytes(5).toString("hex").slice(0, 8);
    await sorgu("UPDATE hasta SET sifre=$1, surum = surum + 1, hatali=0, kilit=NULL WHERE id=$2", [sifreOzet(gecici), hid]);
    return yanit(res, 200, { sifre: gecici });
  }
  // bilgiler: yaş, afazi türü ve yalnızca terapistin gördüğü not
  const yas = g.yas ? parseInt(g.yas, 10) : null, afazi = AFAZI.includes(g.afazi) ? g.afazi : h.afazi;
  if (yas !== null && (isNaN(yas) || yas < 1 || yas > 120)) return hata(res, 400, "Yaş 1 ile 120 arasında olmalı.");
  await sorgu("UPDATE hasta SET yas=$1, afazi=$2, notlar=$3 WHERE id=$4", [yas, afazi, String(g.notlar ?? "").replace(/\u0000/g, "").trim().slice(0, 4000) || null, hid]);
  return yanit(res, 200, { tamam: true });
});
