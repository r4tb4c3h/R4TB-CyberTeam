// Server lokal + build ulang otomatis + reload browser otomatis.
//   npm run dev     -> buka http://localhost:8080
//   npm run watch   -> hanya build ulang dist/ saat file berubah (untuk dipakai bersama ekstensi Live Server)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const PORT = Number(process.env.PORT) || 8080;
const SERVE = !process.argv.includes("--no-serve");
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml" };

const build = () => spawnSync(process.execPath, [path.join(ROOT, "build/index.mjs")], { stdio: "inherit" }).status === 0;
const stamp = () => {
  let t = 0;
  const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else t = Math.max(t, fs.statSync(p).mtimeMs); } };
  for (const d of ["content", "public", "build"]) walk(path.join(ROOT, d));
  return t;
};

build();
let last = stamp();
const clients = new Set();
setInterval(() => {
  const s = stamp();
  if (s === last) return;
  last = s;
  console.log("\n↻ Perubahan terdeteksi, build ulang...");
  if (build()) clients.forEach((r) => r.write("data: reload\n\n"));
}, 700);

if (!SERVE) console.log("Mode watch: dist/ dibangun ulang otomatis saat file berubah. (Ctrl+C untuk berhenti)");
else http.createServer((req, res) => {
  const u = new URL(req.url, "http://localhost");
  if (u.pathname === "/__reload") {
    res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive" });
    res.write("retry: 1000\n\n"); clients.add(res); req.on("close", () => clients.delete(res)); return;
  }
  let f = path.join(DIST, decodeURIComponent(u.pathname));
  if (f !== DIST && !f.startsWith(DIST + path.sep)) { res.writeHead(403).end(); return; }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  let status = 200;
  if (!fs.existsSync(f)) { f = path.join(DIST, "404.html"); status = 404; }
  const ext = path.extname(f);
  let body = fs.readFileSync(f);
  if (ext === ".html") body = Buffer.from(body.toString().replace("</body>", '<script>new EventSource("/__reload").onmessage=()=>location.reload()</script></body>'));
  res.writeHead(status, { "content-type": MIME[ext] || "application/octet-stream", "cache-control": "no-store" });
  res.end(body);
}).listen(PORT, "127.0.0.1", () => console.log(`\nSitus berjalan di http://127.0.0.1:${PORT}  (Ctrl+C untuk berhenti)`));
