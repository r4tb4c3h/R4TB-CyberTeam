// Kerangka halaman: <head>, header (kotak brand + menu), footer.
import { esc } from "./lib.mjs";

export const TOPIC = { keamanan: "Keamanan", phishing: "Phishing", ctf: "CTF", bug: "Bug Bounty", kegiatan: "Kegiatan", umum: "Umum" };

const NAV = [["/", "Beranda"], ["/berita/", "Berita"], ["/events/", "Events"], ["/ctf/", "CTF"], ["/vdp/", "Bug Bounty & VDP"], ["/cfp/", "Call for Paper"], ["/volunteer/", "Volunteer"], ["/sponsor/", "Sponsor"], ["/kontak/", "Kontak"]];

export function layout(site, { title, desc, path, body, type = "website", noindex = false }) {
  const url = site.url + path;
  const full = title === site.name ? title : `${title} — ${site.name}`;
  const nav = NAV.map(([h, t]) => `<a href="${h}"${(h === "/" ? path === "/" : path.startsWith(h)) ? ' class="on"' : ""}>${esc(t)}</a>`).join("");
  const l = site.links;
  return `<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(full)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(url)}">${noindex ? '<meta name="robots" content="noindex,nofollow">' : ""}
<meta property="og:type" content="${type}"><meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${esc(site.url)}/img/logo.png">
<meta name="theme-color" content="#111111">
<link rel="icon" href="/img/logo.png"><link rel="stylesheet" href="/css/style.css"><link rel="stylesheet" href="/css/revisi.css"></head>
<body>
<header class="top"><div class="w nav"><a class="brandbox" href="/"><img src="/img/logo.png" alt="" width="42" height="42"><span class="bt"><span class="brand">R4TB CyberTeam</span><span class="tag">${esc(site.tagline)}</span></span></a><button class="navbtn" type="button" aria-label="Buka menu" aria-expanded="false" aria-controls="menu"><span></span><span></span><span></span></button><nav class="menu" id="menu" aria-label="Menu utama">${nav}</nav></div></header>
<main id="main">
${body}
</main>
<footer><div class="w">© 2026 ${esc(site.name)} · Banda Aceh, Indonesia ·
<a href="mailto:${esc(site.emails.admin)}">${esc(site.emails.admin)}</a> ·
<a href="${esc(l.youtube)}" rel="noopener">YouTube</a> · <a href="${esc(l.whatsapp)}" rel="noopener">WhatsApp Channel</a> · <a href="${esc(l.instagram)}" rel="noopener">Instagram</a> · <a href="${esc(l.linkedin)}" rel="noopener">LinkedIn</a></div></footer>
<script src="/js/qr.js" defer></script><script src="/js/tiket.js" defer></script><script src="/js/main.js" defer></script>
</body></html>`;
}
