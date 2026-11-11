// AfaziTerapi · sunucu ortak yardımcıları: veritabanı, oturum, şifre, istek/yanıt.
// Kişisel veri en aza indirilir: hastalar için yalnızca rumuz, yaş ve afazi türü tutulur; ad soyad tutulmaz.
import crypto from "node:crypto";

let _db = null;
async function havuz() {
  if (_db) return _db;
  if (process.env.PGLITE) {                       // yalnızca yerel deneme için
    const { PGlite } = await import("@electric-sql/pglite");
    const pg = new PGlite(process.env.PGLITE);
    _db = { query: (t, p) => pg.query(t, p) };
  } else {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!url) throw new Error("DATABASE_URL tanımlı değil");
    const { default: pg } = await import("pg");
    const pool = new pg.Pool({ connectionString: url, max: 3, ssl: url.includes("localhost") ? false : { rejectUnauthorized: false } });
    _db = { query: (t, p) => pool.query(t, p) };
  }
  await kur(_db);
  return _db;
}

async function kur(db) {
  const ifadeler = [
    `CREATE TABLE IF NOT EXISTS terapist (id SERIAL PRIMARY KEY, eposta TEXT UNIQUE NOT NULL, ad TEXT NOT NULL,
       sifre TEXT NOT NULL, hatali INT NOT NULL DEFAULT 0, kilit TIMESTAMPTZ, olusturma TIMESTAMPTZ NOT NULL DEFAULT now())`,
    `CREATE TABLE IF NOT EXISTS hasta (id SERIAL PRIMARY KEY, terapist_id INT NOT NULL REFERENCES terapist(id) ON DELETE CASCADE,
       rumuz TEXT NOT NULL, yas INT, afazi TEXT, kod TEXT UNIQUE NOT NULL, riza_tarihi TIMESTAMPTZ NOT NULL,
       olusturma TIMESTAMPTZ NOT NULL DEFAULT now())`,
    `CREATE TABLE IF NOT EXISTS atama (hasta_id INT NOT NULL REFERENCES hasta(id) ON DELETE CASCADE, etkinlik TEXT NOT NULL,
       seviye TEXT NOT NULL, bitis DATE, PRIMARY KEY (hasta_id, etkinlik))`,
    `CREATE TABLE IF NOT EXISTS sonuc (id SERIAL PRIMARY KEY, hasta_id INT NOT NULL REFERENCES hasta(id) ON DELETE CASCADE,
       etkinlik TEXT NOT NULL, seviye TEXT NOT NULL, madde INT NOT NULL, d INT NOT NULL, e INT NOT NULL, y INT NOT NULL, yy INT NOT NULL,
       alinan INT NOT NULL, beklenen INT NOT NULL, sure_sn INT, ayrinti JSONB, tarih TIMESTAMPTZ NOT NULL DEFAULT now())`,
    `CREATE INDEX IF NOT EXISTS sonuc_hasta ON sonuc (hasta_id, tarih)`,
    `ALTER TABLE sonuc ADD COLUMN IF NOT EXISTS oz INT NOT NULL DEFAULT 0`,
    `ALTER TABLE atama ADD COLUMN IF NOT EXISTS ilerle BOOLEAN NOT NULL DEFAULT false`,
    `CREATE TABLE IF NOT EXISTS deneme (anahtar TEXT NOT NULL, tarih TIMESTAMPTZ NOT NULL DEFAULT now())`
  ];
  for (const q of ifadeler) await db.query(q);
}
export async function sorgu(t, p = []) { const db = await havuz(); const r = await db.query(t, p); return r.rows; }

// ---- istek / yanıt ----
export async function govde(req) {
  if (req.body !== undefined && req.body !== null && req.body !== "") return typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  const parcalar = []; for await (const c of req) parcalar.push(c);
  const s = Buffer.concat(parcalar).toString("utf8"); if (s.length > 200000) throw new Error("çok büyük");
  return s ? JSON.parse(s) : {};
}
export function yanit(res, kod, veri, cerezler = []) {
  res.statusCode = kod;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  if (cerezler.length) res.setHeader("Set-Cookie", cerezler);
  res.end(JSON.stringify(veri));
}
export function hata(res, kod, mesaj) { yanit(res, kod, { hata: mesaj }); }
export function sarmala(fn) {
  return async (req, res) => {
    try {
      if (req.method !== "GET" && req.method !== "HEAD") {          // CSRF: yalnızca kendi sitemizden gelen istekler
        const o = req.headers.origin, h = req.headers.host;
        if (o && h && new URL(o).host !== h) return hata(res, 403, "Geçersiz kaynak");
      }
      await fn(req, res);
    } catch (e) { console.error(e); hata(res, 500, "Sunucu hatası"); }
  };
}

// ---- oturum çerezi (HMAC imzalı) ----
const SIR = () => { const s = process.env.AUTH_SECRET; if (!s || s.length < 32) throw new Error("AUTH_SECRET eksik"); return s; };
function imzala(veri) { const b = Buffer.from(JSON.stringify(veri)).toString("base64url"); return b + "." + crypto.createHmac("sha256", SIR()).update(b).digest("base64url"); }
function coz(deger) {
  if (!deger || !deger.includes(".")) return null;
  const [b, i] = deger.split("."); const beklenen = crypto.createHmac("sha256", SIR()).update(b).digest("base64url");
  if (i.length !== beklenen.length || !crypto.timingSafeEqual(Buffer.from(i), Buffer.from(beklenen))) return null;
  const v = JSON.parse(Buffer.from(b, "base64url").toString()); return v.son > Date.now() ? v : null;
}
function cerezOku(req, ad) { const c = req.headers.cookie || ""; const m = c.split(/;\s*/).find(x => x.startsWith(ad + "=")); return m ? decodeURIComponent(m.slice(ad.length + 1)) : null; }
const guvenli = () => (process.env.VERCEL ? "; Secure" : "");
export function oturumAc(ad, veri, gun) { const son = Date.now() + gun * 864e5; return `${ad}=${encodeURIComponent(imzala({ ...veri, son }))}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${gun * 86400}${guvenli()}`; }
export function oturumKapat(ad) { return `${ad}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${guvenli()}`; }
export function terapistOturum(req) { const v = coz(cerezOku(req, "at_t")); return v && v.tid ? v : null; }
export function hastaOturum(req) { const v = coz(cerezOku(req, "at_h")); return v && v.hid ? v : null; }

// ---- şifre ----
export function sifreOzet(sifre) { const tuz = crypto.randomBytes(16); const h = crypto.scryptSync(sifre, tuz, 64); return tuz.toString("hex") + ":" + h.toString("hex"); }
export function sifreDogru(sifre, kayit) { const [t, h] = kayit.split(":"); const a = crypto.scryptSync(sifre, Buffer.from(t, "hex"), 64); return crypto.timingSafeEqual(a, Buffer.from(h, "hex")); }

// ---- hasta giriş kodu: karışmayan harf ve rakamlar ----
const ABC = "ABCDEFGHJKLMNPRSTUVYZ23456789";
export function yeniKod() { let s = ""; const b = crypto.randomBytes(8); for (let i = 0; i < 8; i++) s += ABC[b[i] % ABC.length]; return s.slice(0, 4) + "-" + s.slice(4); }

// ---- kaba kuvvet denemelerine sınır ----
export function ipAl(req) { return String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "?").split(",")[0].trim(); }
export async function denemeSiniri(anahtar, limit, dakika) {
  await sorgu("DELETE FROM deneme WHERE tarih < now() - interval '1 day'");
  const r = await sorgu(`SELECT count(*)::int AS n FROM deneme WHERE anahtar=$1 AND tarih > now() - ($2 || ' minutes')::interval`, [anahtar, String(dakika)]);
  return r[0].n >= limit;
}
export async function denemeYaz(anahtar) { await sorgu("INSERT INTO deneme (anahtar) VALUES ($1)", [anahtar]); }

export const ETKINLIKLER = new Set(["spontane","otomatik","komut","evethayir","nesne","kategori","cumleanlama","tekrar","kategorik","resim","eylem","yanitlayarak","okumakomut","harfrakam","sozcukoku","eslestirme","paragraf","cumle-olusturma","dilbilgisi","pragmatik","senaryo","spontaneyazma","diktehar","diktesoz","bakarak","resimli","cumle","fonolojik","harf","hece","zit","es","soyut"]);
export const SEVIYELER = new Set(["kolay","orta","zor"]);
export const AFAZI = ["Broca (akıcı olmayan)","Wernicke (akıcı)","Global","İletim (kondüksiyon)","Anomik","Transkortikal motor","Transkortikal duyusal","Karma transkortikal","Belirlenmedi"];
export function metin(x, max) { return String(x ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max); }
