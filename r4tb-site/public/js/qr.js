/* ===== R4TB CyberTeam — qr.js =====
   Pembuat kode QR kecil (tanpa library). Mode byte, koreksi error L, versi 1-5 (maks. 106 karakter).
   Pakai: R4TBQR.make("teks") -> { size, get(x,y) }  |  R4TBQR.draw(canvas, "teks", pixel) */
(() => {
  "use strict";
  const DCW = [0, 19, 34, 55, 80, 108], ECW = [0, 7, 10, 15, 20, 26]; // data / koreksi codeword per versi (level L, 1 blok)

  // --- Reed-Solomon (GF(256), polinomial 0x11D) ---
  const EXP = new Array(512), LOG = new Array(256);
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
  function rsRemainder(data, deg) {
    let g = [1];
    for (let i = 0; i < deg; i++) { const n = new Array(g.length + 1).fill(0); g.forEach((c, j) => { n[j] ^= c; n[j + 1] ^= mul(c, EXP[i]); }); g = n; }
    const r = new Array(deg).fill(0);
    for (const b of data) { const f = b ^ r.shift(); r.push(0); if (f) for (let i = 0; i < deg; i++) r[i] ^= mul(g[i + 1], f); }
    return r;
  }

  const MASKS = [
    (x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x, y) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
  ];

  function make(text) {
    const bytes = Array.from(new TextEncoder().encode(String(text)));
    let ver = 0;
    for (let v = 1; v <= 5; v++) if (bytes.length <= DCW[v] - 2) { ver = v; break; }
    if (!ver) throw new Error("Teks terlalu panjang untuk QR (maks. 106 karakter)");
    const size = 17 + 4 * ver, total = DCW[ver] * 8;

    // 1. bitstream data
    const bits = [];
    const put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4); put(bytes.length, 8); bytes.forEach((b) => put(b, 8));
    put(0, Math.min(4, total - bits.length));
    while (bits.length % 8) bits.push(0);
    for (let p = 0xec; bits.length < total; p ^= 0xec ^ 0x11) put(p, 8);
    const cw = [];
    for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(""), 2));
    const all = cw.concat(rsRemainder(cw, ECW[ver]));

    // 2. pola fungsi
    const m = Array.from({ length: size }, () => new Array(size).fill(false));
    const fn = Array.from({ length: size }, () => new Array(size).fill(false));
    const set = (x, y, d) => { m[y][x] = d; fn[y][x] = true; };
    for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const finder = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= size || y >= size) continue; const d = Math.max(Math.abs(dx), Math.abs(dy)); set(x, y, d !== 2 && d !== 4); } };
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    if (ver >= 2) { const c = size - 7; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(c + dx, c + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }
    const formatBits = (mask) => {
      const data = (1 << 3) | mask; // level L = 01
      let r = data; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      const b = ((data << 10) | r) ^ 0x5412, g = (i) => ((b >>> i) & 1) === 1;
      for (let i = 0; i <= 5; i++) set(8, i, g(i));
      set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8));
      for (let i = 9; i < 15; i++) set(14 - i, 8, g(i));
      for (let i = 0; i < 8; i++) set(size - 1 - i, 8, g(i));
      for (let i = 8; i < 15; i++) set(8, size - 15 + i, g(i));
      set(8, size - 8, true);
    };
    formatBits(0); // memesan area format sebelum data ditempatkan

    // 3. tempatkan data (zig-zag)
    let k = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
        const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
        if (!fn[y][x] && k < all.length * 8) { m[y][x] = ((all[k >>> 3] >>> (7 - (k & 7))) & 1) === 1; k++; }
      }
    }

    // 4. pilih mask dengan penalti terendah
    const penalty = (g) => {
      let s = 0;
      const runs = (line) => { let p = 0, run = 1; for (let i = 1; i < line.length; i++) { if (line[i] === line[i - 1]) { run++; } else { if (run >= 5) p += run - 2; run = 1; } } if (run >= 5) p += run - 2; return p; };
      const pat = (line) => { let p = 0; const a = [1, 0, 1, 1, 1, 0, 1]; for (let i = 0; i + 7 <= line.length; i++) { if (a.every((v, j) => (line[i + j] ? 1 : 0) === v)) { const l = [i - 4, i - 3, i - 2, i - 1], r = [i + 7, i + 8, i + 9, i + 10]; const z = (arr) => arr.every((q) => q < 0 || q >= line.length || !line[q]); if (z(l) || z(r)) p += 40; } } return p; };
      for (let y = 0; y < size; y++) { s += runs(g[y]) + pat(g[y]); }
      for (let x = 0; x < size; x++) { const col = g.map((r) => r[x]); s += runs(col) + pat(col); }
      for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) if (g[y][x] === g[y][x + 1] && g[y][x] === g[y + 1][x] && g[y][x] === g[y + 1][x + 1]) s += 3;
      const dark = g.flat().filter(Boolean).length, pct = (dark * 100) / (size * size);
      return s + Math.floor(Math.abs(pct - 50) / 5) * 10;
    };
    let best = null, bestP = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const saved = m.map((r) => r.slice());
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fn[y][x] && MASKS[mask](x, y)) m[y][x] = !m[y][x];
      formatBits(mask);
      const p = penalty(m);
      if (p < bestP) { bestP = p; best = m.map((r) => r.slice()); }
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) m[y][x] = saved[y][x];
    }
    return { size, get: (x, y) => best[y][x] };
  }

  /* Gambar QR ke canvas (latar putih + zona tenang 4 modul) */
  function draw(canvas, text, px = 8) {
    const q = make(text), n = q.size + 8;
    canvas.width = canvas.height = n * px;
    const c = canvas.getContext("2d");
    c.fillStyle = "#fff"; c.fillRect(0, 0, canvas.width, canvas.height);
    c.fillStyle = "#000";
    for (let y = 0; y < q.size; y++) for (let x = 0; x < q.size; x++) if (q.get(x, y)) c.fillRect((x + 4) * px, (y + 4) * px, px, px);
    return canvas;
  }
  window.R4TBQR = { make, draw };
})();
