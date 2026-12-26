// Membuat folder dist/ (situs siap upload) dari content/ + public/.
// Jalankan: npm run build (atau: node build/index.mjs)
import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseMd, readDir, write } from "./lib.mjs";
import { layout, TOPIC } from "./layout.mjs";
import * as P from "./pages.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const site = JSON.parse(fs.readFileSync(path.join(ROOT, "content/site.json"), "utf8"));

// Baca semua file .md di content/<dir>. Beri "draft: true" untuk menyembunyikan.
function load(dir, required) {
  const base = path.join(ROOT, "content", dir);
  return readDir(base, ".md").map((f) => {
    const slug = f.slice(0, -3);
    if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`Nama file tidak valid: ${dir}/${f} (pakai huruf kecil, angka, dan tanda minus)`);
    const { meta, body } = parseMd(path.join(base, f));
    for (const k of required) if (!meta[k]) throw new Error(`${dir}/${f}: field "${k}" wajib diisi`);
    return { slug, body, ...meta };
  }).filter((x) => x.draft !== "true");
}

export function build() {
  const articles = load("berita", ["judul", "tanggal", "topik"]).sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  const events = load("events", ["judul", "jenis", "lokasi", "tanggal", "status"]);
  for (const a of articles) if (!TOPIC[a.topik]) console.warn(`! berita/${a.slug}: topik "${a.topik}" tidak dikenal (pilihan: ${Object.keys(TOPIC).join(", ")}), dipakai "umum"`);
  if (!site.formKeys.default || site.formKeys.default.startsWith("ISI")) console.warn("! formKeys.default di content/site.json belum diisi: form belum bisa mengirim email.");

  try { fs.rmSync(DIST, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); }
  catch (e) { console.warn(`! dist/ tidak bisa dihapus penuh (${e.code}); file lama ditimpa saja.`); }
  fs.cpSync(path.join(ROOT, "public"), DIST, { recursive: true });

  const pages = [];
  // Halaman dengan noindex tidak dimasukkan ke sitemap.
  const emit = (p, o) => { if (!o.noindex) pages.push(p); write(DIST, p.slice(1) + "index.html", layout(site, { ...o, path: p })); };

  emit("/", { title: site.name, desc: "R4TB CyberTeam: tim keamanan siber asal Aceh. Seminar, CTF, pentest, bug bounty, dan komunitas volunteer di Banda Aceh.", body: P.home(site, articles, events) });
  emit("/berita/", { title: "Berita", desc: "Cyber news, tips keamanan, dan laporan kegiatan R4TB CyberTeam.", body: P.beritaIndex(articles) });
  for (const a of articles) emit(`/berita/${a.slug}/`, { title: a.judul, desc: P.summary(a, 160), type: "article", body: P.articlePage(site, a, articles) });
  emit("/events/", { title: "Events", desc: "Acara dan seminar R4TB CyberTeam di Banda Aceh.", body: P.eventsIndex(events) });
  for (const e of events) emit(`/events/${e.slug}/`, { title: `${e.jenis}: ${e.judul}`, desc: e.ringkasan || `${e.jenis} ${e.judul} di ${e.lokasi}.`, type: "article", body: P.eventPage(site, e) });
  emit("/vdp/", { title: "Bug Bounty & VDP", desc: "Kebijakan pengungkapan kerentanan R4TB CyberTeam. Scope: *.r4tb.online", body: P.vdp() });
  emit("/vdp/lapor/", { title: "Lapor Kerentanan", desc: "Formulir pelaporan kerentanan (VDP) R4TB CyberTeam.", body: P.vdpReport(site) });
  emit("/cfp/", { title: "Call for Paper", desc: "Daftar jadi pemateri seminar R4TB CyberTeam di Banda Aceh.", body: P.cfp(site) });
  emit("/volunteer/", { title: "Volunteer", desc: "Gabung jadi volunteer R4TB CyberTeam: pilih event, isi biodata, kirim portofolio.", body: P.volunteer(site, events) });
  emit("/sponsor/", { title: "Jadi Sponsor", desc: "Dukung dan berkolaborasi dengan R4TB CyberTeam di Banda Aceh.", body: P.sponsorPage(site) });
  emit("/kontak/", { title: "Kontak", desc: "Email dan media sosial resmi R4TB CyberTeam.", body: P.kontak(site) });
  write(DIST, "404.html", layout(site, { title: "Halaman tidak ditemukan", desc: "404", path: "/404.html", body: P.notFound() }));
  // Versi gambar: tambahkan ?v=<hash isi file> pada alamat /img/... di HTML. Saat gambar diganti,
  // alamatnya ikut berubah, sehingga browser dan Cloudflare tidak menyajikan gambar lama dari cache.
  const hashes = new Map();
  const imgV = (p) => { if (!hashes.has(p)) { const f = path.join(DIST, p); hashes.set(p, fs.existsSync(f) ? crypto.createHash("md5").update(fs.readFileSync(f)).digest("hex").slice(0, 8) : ""); } return hashes.get(p); };
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
  for (const f of walk(DIST).filter((x) => x.endsWith(".html"))) {
    const html = fs.readFileSync(f, "utf8");
    const out = html.replace(/(["'])(\/img\/[^"'?\s]+\.(?:png|jpe?g|gif|webp|svg))\1/g, (m, q, p) => (imgV(p) ? `${q}${p}?v=${imgV(p)}${q}` : m));
    if (out !== html) fs.writeFileSync(f, out);
  }
  write(DIST, "sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `<url><loc>${site.url}${p}</loc></url>`).join("\n")}\n</urlset>\n`);

  console.log(`OK: ${pages.length} halaman (${articles.length} berita, ${events.length} acara) -> dist/`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) build();
