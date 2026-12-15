/* ===== R4TB CyberTeam — main.js =====
   Isi: 1 Form (email via Web3Forms) · 2 Volunteer · 3 Salin link · 4 Efek "hidup" */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Form: kunci Web3Forms ada di atribut data-key (diisi dari content/site.json) */
  const MAX_FILE = 5 * 1024 * 1024, FILE_OK = /\.(png|jpe?g|pdf|txt|zip)$/i;
  const makeCode = () => "R4TB-" + Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");

  $$("form[data-form]").forEach((f) => f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $(".msg", f), btn = $("button", f), key = f.dataset.key || "";
    const say = (t, ok) => { msg.className = "msg " + (ok ? "ok" : "er"); msg.textContent = t; };
    if (!key || key.startsWith("ISI")) return say("Form belum dikonfigurasi (Access Key Web3Forms belum diisi).");

    const codeField = f.elements.kode_pendaftaran;
    let code = "";
    if (codeField) { code = makeCode(); codeField.value = code; }

    const fd = new FormData(f), val = (k) => String(fd.get(k) || "");
    const file = fd.get("attachment");
    const hasFile = file instanceof File && file.size > 0;
    if (file instanceof File && !hasFile) fd.delete("attachment");
    if (hasFile && file.size > MAX_FILE) return say("Ukuran lampiran maksimal 5 MB.");
    if (hasFile && !FILE_OK.test(file.name)) return say("Jenis lampiran tidak didukung (png, jpg, pdf, txt, zip).");

    fd.append("access_key", key);
    fd.append("from_name", "Website R4TB CyberTeam");
    fd.append("subject", (f.dataset.subject || "[R4TB] Pesan baru").replace(/\{(\w+)\}/g, (_, k) => val(k)));

    btn.disabled = true;
    say("Mengirim...", true);
    try {
      const r = await fetch("https://api.web3forms.com/submit", { method: "POST", body: fd });
      const j = await r.json();
      if (j.success) {
        say(code ? `Terkirim! Kode pendaftaran kamu: ${code}. Simpan kode ini; panitia akan menghubungi lewat email/WhatsApp.` : "Terkirim. Terima kasih!", true);
        f.reset();
      } else {
        say("Gagal: " + (j.message || "coba lagi") + (hasFile ? ` Jika berlanjut, hapus lampiran dan pakai kolom link bukti, atau email ke ${f.dataset.mail}.` : ""));
      }
    } catch { say("Jaringan bermasalah, coba lagi."); }
    btn.disabled = false;
  }));

  /* 2. Volunteer: tombol "Jadi Volunteer" memilih event di formulir */
  const sel = $("#vev");
  if (sel) {
    const slug = new URLSearchParams(location.search).get("event");
    const o = slug && [...sel.options].find((x) => x.dataset.slug === slug);
    if (o) { sel.value = o.value; setTimeout(() => $("#fv").scrollIntoView(), 50); }
    $$("[data-pick]").forEach((b) => b.addEventListener("click", () => {
      sel.value = b.dataset.pick;
      $("#fv").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    }));
  }

  /* 3. Salin link */
  $$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Link tersalin ✓"; }
    catch { b.textContent = "Salin manual dari address bar"; }
  }));

  const sponsorViewport = $(".sponsor-viewport");
  if (sponsorViewport) {
    const sponsorTrack = $(".sponsor-track", sponsorViewport);
    sponsorViewport.addEventListener("pointerdown", () => { sponsorTrack.style.animationPlayState = "paused"; });
    const resumeSponsorTrack = () => setTimeout(() => { sponsorTrack.style.animationPlayState = ""; }, 0);
    sponsorViewport.addEventListener("pointerup", resumeSponsorTrack);
    sponsorViewport.addEventListener("pointercancel", resumeSponsorTrack);
  }

  /* 4. Efek "hidup" (mati otomatis jika pengguna memilih kurangi gerakan) */
  const typ = $("#typ");
  if (typ && !reduce) {
    const words = (typ.dataset.words || "").split("|").filter(Boolean);
    let i = 0, j = 0, del = false;
    (function step() {
      const w = words[i];
      typ.textContent = w.slice(0, j);
      if (!del && j === w.length) { del = true; return setTimeout(step, 1400); }
      if (del && j === 0) { del = false; i = (i + 1) % words.length; }
      j += del ? -1 : 1;
      setTimeout(step, del ? 35 : 70);
    })();
  }

  if (reduce) return;

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.1 });
    $$(".card, .letter, .tst, .sbig, .ticket, section h2, .empty, .info, .art").forEach((el) => { el.classList.add("rv"); io.observe(el); });
  }

  /* Latar jaringan titik + garis; garis menempel ke kursor/jari */
  const cv = Object.assign(document.createElement("canvas"), { id: "bg" });
  document.body.prepend(cv);
  const x = cv.getContext("2d");
  if (!x) return;
  const R = 170;                                  // jangkauan garis ke kursor
  const m = { x: -9999, y: -9999 };
  let w, h, p = [];
  const resize = () => {
    w = cv.width = innerWidth; h = cv.height = innerHeight;
    p = Array.from({ length: Math.min(80, Math.floor((w * h) / 16000)) }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35 }));
  };
  addEventListener("pointermove", (e) => { m.x = e.clientX; m.y = e.clientY; }, { passive: true });
  document.addEventListener("pointerleave", () => { m.x = m.y = -9999; });
  addEventListener("resize", resize);
  resize();
  const tick = () => {
    if (!document.hidden) {
      x.clearRect(0, 0, w, h);
      for (const a of p) {
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;
        const dm = Math.hypot(a.x - m.x, a.y - m.y);
        if (dm < R) { a.x += (m.x - a.x) * 0.012; a.y += (m.y - a.y) * 0.012; }   // tertarik pelan ke kursor
        x.globalAlpha = 0.65; x.fillStyle = "#8CE01D"; x.fillRect(a.x - 1, a.y - 1, 2.4, 2.4);
      }
      x.lineWidth = 1;
      for (let i = 0; i < p.length; i++) {
        for (let k = i + 1; k < p.length; k++) {
          const d = Math.hypot(p[i].x - p[k].x, p[i].y - p[k].y);
          if (d < 130) { x.globalAlpha = (1 - d / 130) * 0.32; x.strokeStyle = "#389B48"; x.beginPath(); x.moveTo(p[i].x, p[i].y); x.lineTo(p[k].x, p[k].y); x.stroke(); }
        }
        const dm = Math.hypot(p[i].x - m.x, p[i].y - m.y);
        if (dm < R) { x.globalAlpha = (1 - dm / R) * 0.85; x.strokeStyle = "#8CE01D"; x.beginPath(); x.moveTo(p[i].x, p[i].y); x.lineTo(m.x, m.y); x.stroke(); }
      }
    }
    requestAnimationFrame(tick);
  };
  tick();
})();
