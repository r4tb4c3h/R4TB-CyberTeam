// Fungsi bantu: escape HTML, markdown mini, baca/tulis file.
import fs from "node:fs";
import path from "node:path";

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const safeUrl = (u) => /^(https:\/\/|\/|#)/.test(u);

// **tebal** dan [teks](tautan). Semua teks di-escape dulu, jadi aman dari XSS.
export const inline = (s) =>
  esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => {
      u = u.replace(/&amp;/g, "&");
      if (!safeUrl(u)) return t;
      const ext = u.startsWith("https://") ? ' target="_blank" rel="noopener noreferrer"' : "";
      return `<a href="${esc(u)}"${ext}>${t}</a>`;
    });

// Markdown mini: paragraf, "## judul", daftar "- " dan "1. ".
export function md(src) {
  const out = [];
  let list = null, para = [];
  const flushP = () => { if (para.length) { out.push(`<p>${para.map(inline).join("<br>")}</p>`); para = []; } };
  const flushL = () => { if (list) { out.push(`<${list.t}>${list.i.map((x) => `<li>${inline(x)}</li>`).join("")}</${list.t}>`); list = null; } };
  for (const raw of String(src).split("\n")) {
    const l = raw.trimEnd();
    let m;
    if (!l.trim()) { flushP(); flushL(); }
    else if ((m = l.match(/^(#{2,3}) (.+)/))) { flushP(); flushL(); out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); }
    else if ((m = l.match(/^- (.+)/))) { flushP(); if (!list || list.t !== "ul") { flushL(); list = { t: "ul", i: [] }; } list.i.push(m[1]); }
    else if ((m = l.match(/^\d+\. (.+)/))) { flushP(); if (!list || list.t !== "ol") { flushL(); list = { t: "ol", i: [] }; } list.i.push(m[1]); }
    else { flushL(); para.push(l); }
  }
  flushP(); flushL();
  return out.join("\n");
}

// Teks polos (untuk ringkasan/meta description)
export const plain = (s) =>
  String(s).replace(/\*\*(.+?)\*\*/g, "$1").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{2,3} /gm, "").replace(/^(- |\d+\. )/gm, "").replace(/\s+/g, " ").trim();

export function parseMd(file) {
  const t = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const m = t.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`Front-matter (--- ... ---) tidak ditemukan di ${file}`);
  const meta = {};
  for (const l of m[1].split("\n")) { const i = l.indexOf(":"); if (i > 0) meta[l.slice(0, i).trim()] = l.slice(i + 1).trim(); }
  return { meta, body: m[2].trim() };
}

export const readDir = (dir, ext) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(ext)).sort() : []);
export const write = (root, rel, content) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); };
export const fmtDate = (d) => {
  const t = new Date(`${d}T00:00:00Z`);
  return isNaN(t) ? d : t.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
};
