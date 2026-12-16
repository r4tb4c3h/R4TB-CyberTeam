/* ===== R4TB CyberTeam — tiket.js =====
   Isi: 0 Menu hamburger · 1 Slider poster · 2 Tiket QR digital setelah daftar · 3 Halaman verifikasi panitia
   Butuh: qr.js (R4TBQR). Tidak ada library lain. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CODE_RE = /R4TB-[A-HJ-NP-Z2-9]{6}/i;

  /* 0. Menu hamburger untuk layar sempit */
  document.documentElement.classList.add("js");
  const top = $(".top"), mbtn = $(".navbtn");
  if (top && mbtn) {
    const setMenu = (open) => { top.classList.toggle("open", open); mbtn.setAttribute("aria-expanded", String(open)); mbtn.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu"); };
    mbtn.addEventListener("click", () => setMenu(!top.classList.contains("open")));
    $$("#menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && top.classList.contains("open")) { setMenu(false); mbtn.focus(); } });
    document.addEventListener("click", (e) => { if (top.classList.contains("open") && !top.contains(e.target)) setMenu(false); });
    matchMedia("(min-width:1101px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });
  }

  /* 1. Slider: geser otomatis 5 detik, berhenti saat disentuh mouse/fokus, bisa digeser dengan jari */
  $$("[data-slider]").forEach((sl) => {
    const track = $(".slides", sl), n = track.children.length, dots = $(".sl-dots", sl);
    let i = 0, timer = 0, moved = false;
    const dotEls = Array.from({ length: n }, (_, k) => {
      const b = Object.assign(document.createElement("button"), { type: "button" });
      b.setAttribute("aria-label", `Slide ${k + 1}`); b.addEventListener("click", () => go(k)); dots.append(b); return b;
    });
    const go = (k) => {
      i = (k + n) % n; track.style.transform = `translateX(${-100 * i}%)`;
      dotEls.forEach((d, j) => d.classList.toggle("on", j === i));
      [...track.children].forEach((s, j) => s.setAttribute("aria-hidden", j === i ? "false" : "true"));
    };
    const stop = () => { clearInterval(timer); timer = 0; };
    const play = () => { if (!reduce && n > 1 && !timer) timer = setInterval(() => go(i + 1), 5000); };
    $(".sl-prev", sl).addEventListener("click", () => go(i - 1));
    $(".sl-next", sl).addEventListener("click", () => go(i + 1));
    sl.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") stop(); });
    sl.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") play(); });
    sl.addEventListener("focusin", stop); sl.addEventListener("focusout", play);
    let x0 = null;
    sl.addEventListener("pointerdown", (e) => { x0 = e.clientX; moved = false; stop(); });
    sl.addEventListener("pointerup", (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 45) { moved = true; go(i + (e.clientX < x0 ? 1 : -1)); } x0 = null; if (e.pointerType !== "mouse") play(); });
    sl.addEventListener("click", (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
    go(0); play();
  });

  /* 2. Tiket QR digital. Dipicu otomatis saat formulir tiket berhasil terkirim. */
  const wrap = $("[data-ticket]");
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* abaikan */ } } };
  const verifUrl = (code) => `${location.origin}/verifikasi/?k=${code}`;

  function drawTicket(t) {
    const W = 1000, H = 420, c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d");
    const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, "#0f130f"); bg.addColorStop(1, "#16241a");
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = "#389b48"; g.lineWidth = 4; g.strokeRect(8, 8, W - 16, H - 16);
    g.setLineDash([10, 8]); g.beginPath(); g.moveTo(690, 28); g.lineTo(690, H - 28); g.stroke(); g.setLineDash([]);
    const fit = (txt, max, size, weight = "600") => { let s = size; do { g.font = `${weight} ${s}px system-ui,Segoe UI,Roboto,sans-serif`; s -= 1; } while (g.measureText(txt).width > max && s > 12); return txt; };
    g.fillStyle = "#8ce01d"; g.font = "700 18px ui-monospace,Menlo,monospace"; g.fillText("R4TB CYBERTEAM  ·  TIKET SEMINAR", 40, 56);
    g.fillStyle = "#fff"; g.fillText(fit(t.judul.replace(/^Seminar:\s*/, ""), 620, 44, "800"), 40, 112);
    g.fillStyle = "#9aa89a"; g.font = "600 15px system-ui,sans-serif"; g.fillText("ATAS NAMA", 40, 170);
    g.fillStyle = "#e9efe9"; g.fillText(fit(t.name, 620, 32, "700"), 40, 204);
    g.fillStyle = "#9aa89a"; g.font = "600 15px system-ui,sans-serif"; g.fillText("PAKET", 40, 250);
    g.fillStyle = "#e9efe9"; g.fillText(fit(t.paket, 620, 24), 40, 280);
    g.fillStyle = "#9aa89a"; g.font = "600 15px system-ui,sans-serif"; g.fillText("WAKTU & TEMPAT", 40, 320);
    g.fillStyle = "#e9efe9"; g.fillText(fit(t.waktu, 620, 22), 40, 350); g.fillText(fit(t.lokasi, 620, 22), 40, 380);
    const q = document.createElement("canvas"); window.R4TBQR.draw(q, verifUrl(t.code), 8);
    g.fillStyle = "#fff"; g.beginPath(); g.roundRect ? g.roundRect(720, 40, 240, 240, 14) : g.rect(720, 40, 240, 240); g.fill();
    g.drawImage(q, 726, 46, 228, 228);
    g.fillStyle = "#8ce01d"; g.font = "700 30px ui-monospace,Menlo,monospace"; g.textAlign = "center"; g.fillText(t.code, 840, 330);
    g.fillStyle = "#9aa89a"; g.font = "600 14px system-ui,sans-serif"; g.fillText("Tunjukkan QR ke panitia di meja registrasi", 840, 362); g.textAlign = "left";
    return c;
  }

  function showTicket(t, restored) {
    const out = $("#tiket-hasil"); if (!out || !window.R4TBQR) return;
    const cv = drawTicket(t);
    out.replaceChildren();
    const h = Object.assign(document.createElement("h3"), { textContent: restored ? "Tiket terakhir di perangkat ini" : "Tiket kamu sudah jadi!" });
    const p = Object.assign(document.createElement("p"), { className: "mut", textContent: `Kode: ${t.code}. Unduh dan simpan tiket ini, lalu tunjukkan QR ke panitia di meja registrasi pintu masuk lokasi.` });
    const a = Object.assign(document.createElement("a"), { className: "btn", textContent: "Unduh tiket (PNG)", href: cv.toDataURL("image/png"), download: `tiket-r4tb-${t.code}.png` });
    out.append(h, p, cv, document.createElement("br"), a);
    out.hidden = false;
    if (!restored) out.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  }

  if (wrap) {
    // main.js membuat kode lalu mengirim ke Web3Forms; kita "mendengarkan" kiriman itu: bila sukses, tampilkan tiket.
    const nativeFetch = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const res = await nativeFetch(input, init);
      try {
        const body = init && init.body;
        if (body instanceof FormData && body.get("kode_pendaftaran") && String(input).includes("web3forms")) {
          const t = { code: String(body.get("kode_pendaftaran")), name: String(body.get("name") || ""), paket: String(body.get("paket") || "Gratis"), judul: wrap.dataset.judul, waktu: wrap.dataset.waktu, lokasi: wrap.dataset.lokasi };
          res.clone().json().then((j) => { if (j && j.success) { store.set("r4tb_ticket_last", JSON.stringify(t)); showTicket(t, false); } }).catch(() => {});
        }
      } catch { /* jangan ganggu pengiriman formulir */ }
      return res;
    };
    try { const last = JSON.parse(store.get("r4tb_ticket_last") || "null"); if (last && last.code && last.judul === wrap.dataset.judul) showTicket(last, true); } catch { /* abaikan */ }
  }

  /* 3. Verifikasi panitia: cek QR/kode terhadap daftar peserta yang disimpan di perangkat ini */
  const V = $("[data-verif]");
  if (V) {
    const KEY = "r4tb_registry_v1";
    const load = () => { try { return JSON.parse(store.get(KEY) || "{}"); } catch { return {}; } };
    let reg = load(), cur = null, stream = null, loop = 0, last = { v: "", t: 0 };
    const res = $("#vres"), tag = $(".vtag", res), info = $(".vinfo", res), hadirBtn = $("#vhadir"), stat = $("#vstat");
    const save = () => store.set(KEY, JSON.stringify(reg));
    const count = () => { const k = Object.keys(reg); stat.textContent = `Terdaftar: ${k.length} peserta · Sudah hadir: ${k.filter((x) => reg[x].hadir).length}`; };
    const show = (cls, title, text) => { res.className = "vres " + cls; tag.textContent = title; info.textContent = text; hadirBtn.hidden = cls !== "ok"; };
    const clock = (iso) => new Date(iso).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

    function check(raw) {
      const m = String(raw || "").match(CODE_RE);
      cur = null;
      if (!m) return show("no", "TIDAK TERDAFTAR", "Kode tidak dikenali.");
      const code = m[0].toUpperCase(), r = reg[code];
      if (!r) return show("no", "TIDAK TERDAFTAR", `Kode ${code} tidak ada di daftar peserta.`);
      cur = code;
      if (r.hadir) return show("used", "SUDAH CHECK-IN", `${r.nama || code} sudah masuk pukul ${clock(r.hadir)}.`);
      show("ok", "TERDAFTAR", `${r.nama || "Peserta"} (${code})`);
      if ($("#vauto").checked) markHadir();
    }
    function markHadir() {
      if (!cur || !reg[cur] || reg[cur].hadir) return;
      reg[cur].hadir = new Date().toISOString(); save(); count();
      show("used", "HADIR TERCATAT", `${reg[cur].nama || cur} ditandai hadir pukul ${clock(reg[cur].hadir)}.`);
    }

    $("#vcheck").addEventListener("click", () => check($("#vcode").value));
    $("#vcode").addEventListener("keydown", (e) => { if (e.key === "Enter") check(e.target.value); });
    hadirBtn.addEventListener("click", markHadir);

    $("#vsave").addEventListener("click", () => {
      let n = 0;
      for (const line of $("#vlist").value.split(/\r?\n/)) {
        const m = line.match(CODE_RE); if (!m) continue;
        const code = m[0].toUpperCase(), nama = line.replace(m[0], "").replace(/^[\s,;:|\t–-]+|[\s,;:|\t–-]+$/g, "");
        reg[code] = { nama: nama || (reg[code] && reg[code].nama) || "", hadir: (reg[code] && reg[code].hadir) || null }; n++;
      }
      save(); count(); $("#vlist").value = ""; show("", "DAFTAR TERSIMPAN", `${n} kode diproses. Siap scan.`);
    });
    $("#vexport").addEventListener("click", () => {
      const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
      const rows = ["kode,nama,waktu_hadir", ...Object.keys(reg).map((k) => [k, q(reg[k].nama), reg[k].hadir || ""].join(","))];
      const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" })), download: "kehadiran-seminar.csv" });
      a.click(); URL.revokeObjectURL(a.href);
    });
    $("#vreset").addEventListener("click", () => {
      if ($("#vreset").dataset.sure !== "1") { $("#vreset").dataset.sure = "1"; $("#vreset").textContent = "Klik lagi untuk menghapus semua"; setTimeout(() => { $("#vreset").dataset.sure = ""; $("#vreset").textContent = "Hapus semua data"; }, 4000); return; }
      reg = {}; save(); count(); $("#vreset").dataset.sure = ""; $("#vreset").textContent = "Hapus semua data"; show("", "SIAP SCAN", "Semua data peserta dihapus dari perangkat ini.");
    });

    const stopCam = () => { clearInterval(loop); if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; $("#vvid").hidden = true; $("#vstop").hidden = true; $("#vscan").hidden = false; };
    $("#vstop").addEventListener("click", stopCam);
    $("#vscan").addEventListener("click", async () => {
      if (!("BarcodeDetector" in window) || !navigator.mediaDevices) return show("", "KAMERA TIDAK DIDUKUNG", "Browser ini belum bisa scan di halaman. Pakai kamera bawaan HP (scan QR lalu halaman ini terbuka otomatis) atau ketik kodenya.");
      try {
        const det = new BarcodeDetector({ formats: ["qr_code"] }), vid = $("#vvid");
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        vid.srcObject = stream; vid.hidden = false; await vid.play(); $("#vstop").hidden = false; $("#vscan").hidden = true;
        loop = setInterval(async () => {
          try { const f = await det.detect(vid); if (f[0]) { const v = f[0].rawValue, now = Date.now(); if (v !== last.v || now - last.t > 3000) { last = { v, t: now }; check(v); } } } catch { /* frame kosong */ }
        }, 250);
      } catch { show("", "KAMERA DITOLAK", "Izinkan akses kamera di browser, atau ketik kodenya."); }
    });

    const vq = $("#vqr"); if (vq && window.R4TBQR) { try { window.R4TBQR.draw(vq, `${location.origin}/verifikasi/`, 4); } catch { /* abaikan */ } }
    count();
    const k = new URLSearchParams(location.search).get("k"); // dibuka dari scan kamera bawaan HP
    if (k) { $("#vcode").value = k; check(k); }
  }
})();
