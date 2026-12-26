// Kerangka halaman: <head>, header (kotak brand + menu), footer.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { esc } from "./lib.mjs";

// Versi aset: berubah otomatis saat CSS/JS berubah, sehingga cache lama di HP tidak terpakai.
const PUB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public");
const ASSET_V = (() => { const h = crypto.createHash("md5"); for (const f of ["css/style.css", "css/revisi.css", "js/ui.js", "js/main.js"]) { try { h.update(fs.readFileSync(path.join(PUB, f))); } catch { /* lewati */ } } return h.digest("hex").slice(0, 8); })();

// Gaya menu hamburger ditaruh di <head> agar tetap jalan walau revisi.css gagal dimuat.
const NAV_CSS = `.menu{display:contents}.navbtn{display:none;margin-left:auto;width:46px;height:46px;border:1px solid #389b4899;border-radius:12px;background:linear-gradient(135deg,#0f130f,#142014);cursor:pointer;padding:0;place-content:center;gap:5px;flex:none}.navbtn span{display:block;width:22px;height:2.5px;border-radius:2px;background:#8ce01d;transition:transform .25s,opacity .2s}.navbtn:hover,.navbtn:focus-visible{box-shadow:0 0 14px #8ce01d55;outline:none}.top.open .navbtn span:nth-child(1){transform:translateY(7.5px) rotate(45deg)}.top.open .navbtn span:nth-child(2){opacity:0}.top.open .navbtn span:nth-child(3){transform:translateY(-7.5px) rotate(-45deg)}@media(max-width:1100px){.nav{height:auto;min-height:78px;flex-wrap:wrap;overflow:visible;padding-top:8px;padding-bottom:8px;white-space:normal}.menu{display:flex;flex-wrap:wrap;gap:6px 16px;flex-basis:100%}.js .nav{flex-wrap:nowrap;height:78px;padding-top:0;padding-bottom:0}.js .navbtn{display:grid}.js .menu{display:none;position:absolute;left:0;right:0;top:100%;flex-direction:column;flex-wrap:nowrap;gap:0;padding:6px 20px 16px;background:#111;border-bottom:1px solid #2a332a;box-shadow:0 18px 30px #000a;max-height:calc(100vh - 80px);overflow-y:auto}.js .top.open .menu{display:flex}.js .menu a{padding:14px 8px;font-size:16px;border-bottom:1px solid #ffffff14}.js .menu a:last-child{border-bottom:0}.js .menu a.on{color:#8ce01d;font-weight:700}}@media(max-width:420px){.brandbox .tag{display:none}.brandbox{padding:7px 12px 7px 9px}}`;

export const TOPIC = { keamanan: "Keamanan", phishing: "Phishing", ctf: "CTF", bug: "Bug Bounty", kegiatan: "Kegiatan", umum: "Umum" };

const NAV = [["/", "Beranda"], ["/berita/", "Berita"], ["/events/", "Events"], ["ctf", "CTF"], ["/vdp/", "Bug Bounty & VDP"], ["/cfp/", "Call for Paper"], ["/volunteer/", "Volunteer"], ["/sponsor/", "Sponsor"], ["/kontak/", "Kontak"]];

export function layout(site, { title, desc, path, body, type = "website", noindex = false }) {
  const url = site.url + path;
  const full = title === site.name ? title : `${title} — ${site.name}`;
  const nav = NAV.map(([k, t]) => { const h = k === "ctf" ? site.links.ctf : k; const ext = /^https?:/.test(h); return `<a href="${esc(h)}"${ext ? ' target="_blank" rel="noopener"' : (h === "/" ? path === "/" : path.startsWith(h)) ? ' class="on"' : ""}>${esc(t)}</a>`; }).join("");
  const l = site.links;
  return `<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(full)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(url)}">${noindex ? '<meta name="robots" content="noindex,nofollow">' : ""}
<meta property="og:type" content="${type}"><meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${esc(site.url)}/img/logo.png">
<meta name="theme-color" content="#111111">
<link rel="icon" href="/img/logo.png"><link rel="stylesheet" href="/css/style.css?v=${ASSET_V}"><style>${NAV_CSS}</style><link rel="stylesheet" href="/css/revisi.css?v=${ASSET_V}"></head>
<body>
<header class="top"><div class="w nav"><a class="brandbox" href="/"><img src="/img/logo.png" alt="" width="42" height="42"><span class="bt"><span class="brand">R4TB CyberTeam</span><span class="tag">${esc(site.tagline)}</span></span></a><button class="navbtn" type="button" aria-label="Buka menu" aria-expanded="false" aria-controls="menu"><span></span><span></span><span></span></button><nav class="menu" id="menu" aria-label="Menu utama">${nav}</nav></div></header>
<main id="main">
${body}
</main>
<footer><div class="w">© 2026 ${esc(site.name)} · Banda Aceh, Indonesia ·
<a href="mailto:${esc(site.emails.admin)}">${esc(site.emails.admin)}</a> ·
<a href="${esc(l.youtube)}" rel="noopener">YouTube</a> · <a href="${esc(l.whatsapp)}" rel="noopener">WhatsApp Channel</a> · <a href="${esc(l.instagram)}" rel="noopener">Instagram</a> · <a href="${esc(l.linkedin)}" rel="noopener">LinkedIn</a></div></footer>
<script src="/js/ui.js?v=${ASSET_V}" defer></script><script src="/js/main.js?v=${ASSET_V}" defer></script>
</body></html>`;
}
