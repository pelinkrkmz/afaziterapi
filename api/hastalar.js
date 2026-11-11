// Terapistin hastaları: listeleme, ekleme, güncelleme, silme, kod yenileme, etkinlik atama ve istatistik.
// Her sorgu terapist_id ile sınırlanır; terapist yalnızca kendi hastalarını görür.
import { sarmala, sorgu, govde, yanit, hata, terapistAktif, yeniKod, metin, ETKINLIKLER, SEVIYELER, AFAZI, sonucKaydet, simdikiSeviye } from "./_lib/ortak.js";

async function sahip(tid, hid) { const r = await sorgu("SELECT * FROM hasta WHERE id=$1 AND terapist_id=$2", [hid, tid]); return r[0] || null; }
async function benzersizKod() { for (;;) { const k = yeniKod(); const r = await sorgu("SELECT 1 FROM hasta WHERE kod=$1", [k]); if (!r.length) return k; } }

export default sarmala(async (req, res) => {
  const o = await terapistAktif(req); if (!o) return hata(res, 401, "Oturum kapandı. Tekrar giriş yapın.");
  const tid = o.tid, url = new URL(req.url, "http://x"), hid = parseInt(url.searchParams.get("id") || "0", 10);

  if (req.method === "GET" && !hid) {
    const r = await sorgu(`SELECT h.id, h.no, h.dosya_no, h.rumuz, h.yas, h.afazi, h.kod, h.olusturma,
        (SELECT max(tarih) FROM sonuc s WHERE s.hasta_id=h.id) AS son,
        (SELECT count(*)::int FROM sonuc s WHERE s.hasta_id=h.id) AS oturum,
        (SELECT CASE WHEN sum(beklenen)>0 THEN round(100.0*sum(alinan)/sum(beklenen))::int END FROM sonuc s WHERE s.hasta_id=h.id AND s.oz=0 AND s.tarih > now() - interval '30 days') AS basari,
        (SELECT count(*)::int FROM atama a WHERE a.hasta_id=h.id AND (a.bitis IS NULL OR a.bitis >= current_date)) AS atama
      FROM hasta h WHERE h.terapist_id=$1 ORDER BY h.no`, [tid]);
    return yanit(res, 200, { hastalar: r, afaziTurleri: AFAZI });
  }
  if (req.method === "GET" && hid) {
    const h = await sahip(tid, hid); if (!h) return hata(res, 404, "Hasta bulunamadı.");
    const atama = await sorgu("SELECT etkinlik, seviye, ilerle, to_char(bitis,'YYYY-MM-DD') AS bitis FROM atama WHERE hasta_id=$1", [hid]);
    for (const a of atama) a.simdi = await simdikiSeviye(hid, a);
    const sonuc = await sorgu(`SELECT id, etkinlik, seviye, madde, d, e, y, yy, alinan, beklenen, sure_sn, tarih, ayrinti, oz, kaynak
      FROM sonuc WHERE hasta_id=$1 ORDER BY tarih DESC LIMIT 500`, [hid]);
    return yanit(res, 200, { hasta: { id: h.id, no: h.no, dosya_no: h.dosya_no, rumuz: h.rumuz, yas: h.yas, afazi: h.afazi, kod: h.kod, olusturma: h.olusturma }, atama, sonuc, afaziTurleri: AFAZI });
  }

  const g = req.method === "DELETE" ? {} : await govde(req);
  if (req.method === "POST" && hid && g.islem === "seans") {     // terapistin seansta puanladığı çalışma
    const h = await sahip(tid, hid); if (!h) return hata(res, 404, "Hasta bulunamadı.");
    if (!(await sonucKaydet(hid, g, "terapist"))) return hata(res, 400, "Geçersiz sonuç.");
    return yanit(res, 200, { tamam: true });
  }
  if (req.method === "POST") {
    const dosya = metin(g.dosya_no, 30);
    const rumuz = metin(g.rumuz, 40), yas = g.yas ? parseInt(g.yas, 10) : null, afazi = AFAZI.includes(g.afazi) ? g.afazi : "Belirlenmedi";
    if (!rumuz) return hata(res, 400, "Rumuz yazın (ad soyad yazmayın).");
    if (yas !== null && (isNaN(yas) || yas < 1 || yas > 120)) return hata(res, 400, "Yaş 1 ile 120 arasında olmalı.");
    if (!g.riza) return hata(res, 400, "Hastanın ya da yasal temsilcisinin açık rızasının alındığını onaylayın.");
    const n = await sorgu("SELECT count(*)::int AS n FROM hasta WHERE terapist_id=$1", [tid]);
    if (n[0].n >= 300) return hata(res, 400, "Hasta sınırına ulaşıldı.");
    const no = (await sorgu("SELECT COALESCE(max(no),0)+1 AS no FROM hasta WHERE terapist_id=$1", [tid]))[0].no;
    const r = await sorgu("INSERT INTO hasta (terapist_id, no, dosya_no, rumuz, yas, afazi, kod, riza_tarihi) VALUES ($1,$2,$3,$4,$5,$6,$7, now()) RETURNING id, no, kod",
      [tid, no, dosya || null, rumuz, yas, afazi, await benzersizKod()]);
    return yanit(res, 200, { hasta: r[0] });
  }
  if (!hid) return hata(res, 400, "Hasta seçilmedi.");
  const h = await sahip(tid, hid); if (!h) return hata(res, 404, "Hasta bulunamadı.");

  if (req.method === "PATCH") {
    if (g.islem === "kod") { const k = await benzersizKod(); await sorgu("UPDATE hasta SET kod=$1 WHERE id=$2", [k, hid]); return yanit(res, 200, { kod: k }); }
    if (g.islem === "atama") {
      const liste = Array.isArray(g.atama) ? g.atama.slice(0, 60) : [];
      for (const a of liste) if (!ETKINLIKLER.has(a.etkinlik) || !SEVIYELER.has(a.seviye) || (a.bitis && !/^\d{4}-\d{2}-\d{2}$/.test(a.bitis))) return hata(res, 400, "Geçersiz atama.");
      await sorgu("DELETE FROM atama WHERE hasta_id=$1", [hid]);
      for (const a of liste) await sorgu("INSERT INTO atama (hasta_id, etkinlik, seviye, bitis, ilerle) VALUES ($1,$2,$3,$4,$5)", [hid, a.etkinlik, a.seviye, a.bitis || null, !!a.ilerle]);
      return yanit(res, 200, { tamam: true });
    }
    const rumuz = metin(g.rumuz, 40), yas = g.yas ? parseInt(g.yas, 10) : null, afazi = AFAZI.includes(g.afazi) ? g.afazi : h.afazi;
    if (!rumuz) return hata(res, 400, "Rumuz boş olamaz.");
    if (yas !== null && (isNaN(yas) || yas < 1 || yas > 120)) return hata(res, 400, "Yaş 1 ile 120 arasında olmalı.");
    await sorgu("UPDATE hasta SET rumuz=$1, yas=$2, afazi=$3, dosya_no=$4 WHERE id=$5", [rumuz, yas, afazi, metin(g.dosya_no, 30) || null, hid]);
    return yanit(res, 200, { tamam: true });
  }
  if (req.method === "DELETE") {
    await sorgu("DELETE FROM hasta WHERE id=$1 AND terapist_id=$2", [hid, tid]);   // atama ve sonuçlar da silinir
    return yanit(res, 200, { tamam: true });
  }
  return hata(res, 405, "Desteklenmeyen istek");
});
