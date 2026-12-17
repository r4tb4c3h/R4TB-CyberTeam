/* ===== R4TB CyberTeam — ui.js =====
   Isi: 0 Menu hamburger · 1 Slider poster seminar. Tanpa library. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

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
})();
