// Isi (body) tiap halaman. Teks yang sering diubah ada di content/, bukan di sini.
import { esc, inline, md, plain, fmtDate } from "./lib.mjs";
import { TOPIC } from "./layout.mjs";

const li = (a) => `<ul>${a.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const svg = (d, fill = "none") => `<svg class="ico" viewBox="0 0 24 24" width="20" height="20" fill="${fill}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICON = {
  pin: svg('<path d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
  ig: svg('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>'),
  in: svg('<path d="M4.98 3.5a2.5 2.5 0 11-.01 5 2.5 2.5 0 01.01-5zM3 9.75h4V21H3zM9.75 9.75h3.8v1.6h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1V21h-4v-4.9c0-1.17-.02-2.67-1.63-2.67-1.63 0-1.88 1.27-1.88 2.59V21h-4z"/>', "currentColor"),
  mail: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 7 9-7"/>'),
  yt: svg('<rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M10 9.5v5l4.5-2.5z"/>'),
  wa: svg('<path d="M12 3a9 9 0 00-7.8 13.5L3 21l4.6-1.2A9 9 0 1012 3z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2z"/>'),
};
const topicImg = (t) => `/img/news/${TOPIC[t] ? t : "umum"}.svg`;
// Gambar berita: pakai "gambar:" di file .md bila ada, kalau tidak pakai ilustrasi sesuai topik.
const newsImg = (a) => esc(a.gambar || topicImg(a.topik));
export const summary = (a, n = 170) => a.ringkasan || (plain(a.body).length > n ? plain(a.body).slice(0, n).trim() + "…" : plain(a.body));
const https = (u) => (/^https:\/\//.test(u || "") ? u : "");
const section = (inner, cls = "") => `<section${cls ? ` class="${cls}"` : ""}><div class="w">${inner}</div></section>`;
const mail = (a) => `<a href="mailto:${esc(a)}">${esc(a)}</a>`;

// ---------- form (kunci Web3Forms diambil dari site.formKeys[kind], cadangan: default) ----------
const field = (label, name, attrs = "") => `<label>${label}<input name="${name}" ${attrs}></label>`;
const area = (label, name, max = 2000, req = "required", extra = "") => `<label>${label}<textarea name="${name}" ${req} maxlength="${max}" ${extra}></textarea></label>`;
const sel = (label, name, opts, attrs = "") => `<label>${label}<select name="${name}" ${attrs}>${opts.map((o) => `<option>${esc(o)}</option>`).join("")}</select></label>`;
const consent = (t) => `<label class="chk"><input type="checkbox" name="setuju" required> ${t}</label>`;
const docBtn = (href, label) => `<a class="btn o" href="${href}" target="_blank" rel="noopener">${label}</a>`;
const form = (site, kind, id, subject, inner, btn, extra = "") => `<form class="letter" id="${id}" data-form data-key="${esc(site.formKeys[kind] || site.formKeys.default)}" data-mail="${esc(site.emails.admin)}" data-subject="${esc(subject)}"><input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off">${inner}<div class="row factions"><button class="btn">${btn}</button>${extra}</div><div class="msg" role="status"></div></form>`;

// ---------- kartu ----------
export const newsCard = (a) => `<article class="card news"><a href="/berita/${a.slug}/" tabindex="-1" aria-hidden="true"><img class="nimg" src="${newsImg(a)}" alt="" loading="lazy" width="640" height="360"></a>
<div class="meta"><span class="st">${esc(TOPIC[a.topik] || "Umum")}</span><small>${fmtDate(a.tanggal)}</small></div>
<h3><a href="/berita/${a.slug}/">${esc(a.judul)}</a></h3><p>${esc(summary(a))}</p><a class="btn s o" href="/berita/${a.slug}/">Baca selengkapnya →</a></article>`;

export const eventCard = (e) => `<article class="card news"><a href="/events/${e.slug}/" tabindex="-1" aria-hidden="true"><img class="nimg" src="${esc(e.gambar || "/img/news/event.svg")}" alt="" loading="lazy" width="640" height="360"></a>
<div class="meta"><span class="st">${esc(e.jenis)}</span><span class="st hot">${esc(e.status)}</span></div>
<h3><a href="/events/${e.slug}/">${esc(e.jenis)}: ${esc(e.judul)}</a></h3><p class="loc">${ICON.pin} Lokasi: ${esc(e.lokasi)}</p><p>Jadwal: ${esc(e.tanggal)}</p>
<div class="row cta">${e.tiket === "ya" ? `<a class="btn s" href="/events/${e.slug}/#tiket">Daftar Tiket</a>` : ""}<a class="btn s o" href="/events/${e.slug}/">Lihat detail →</a></div></article>`;

// ---------- sponsor & testimoni ----------
const sponsor = (s) => {
  const img = `<img src="${esc(s.logo)}" alt="${esc(s.name)}">`;
  const cap = s.caption ? `<small class="scap">${esc(s.caption)}</small>` : "";
  return s.url
    ? `<a class="sbig" href="${esc(s.url)}" target="_blank" rel="noopener sponsored" aria-label="${esc(s.name)}">${img}${cap}</a>`
    : `<div class="sbig" role="img" aria-label="${esc(s.name)}">${img}${cap}</div>`;
};
const activeSponsors = (site) => site.sponsors.filter((s) => s.enabled !== false);
const sponsors = (site) => {
  const current = activeSponsors(site);
  const slides = current.map((s, i) => `<div class="sponsor-slide" role="group" aria-roledescription="slide" aria-label="Sponsor ${i + 1} dari ${current.length}">${sponsor(s)}</div>`).join("");
  return section(`<h2 class="sph">KOLABORASI DAN SPONSOR KAMI</h2>${current.length ? `<div class="spons is-carousel"><div class="sponsor-viewport"><div class="sponsor-track"><div class="sponsor-set">${slides}</div><div class="sponsor-set" aria-hidden="true" inert>${slides}</div></div></div></div>` : '<div class="empty">Belum ada sponsor.</div>'}
<div class="row center mt"><a class="btn" href="/sponsor/">Jadi Sponsor</a><a class="btn o" href="/kontak/">Hubungi kami</a></div>`);
};

const testimonial = (t) => `<article class="tst"><div class="tph">${t.photo ? `<img src="${esc(t.photo)}" alt="Foto ${esc(t.name)}" loading="lazy" style="object-position:${esc(t.pos || "50% 50%")}">` : `<div class="tinitials" aria-hidden="true">MI</div>`}
<div class="tbadge"><b>${esc(t.name)}</b><span>${esc(t.role)}${t.school ? ` · ${esc(t.school)}` : ""}</span></div></div>
<div class="tbd"><div class="tq">“</div><h3>Kesan</h3><p>${esc(t.kesan)}</p><h3>Pesan</h3><p>${esc(t.pesan)}</p>
<div class="row mt">${https(t.ig) ? `<a class="btn s o" href="${esc(t.ig)}" target="_blank" rel="noopener noreferrer">${ICON.ig} ${esc(t.ig_handle || "Instagram")}</a>` : ""}${https(t.youtube) ? `<a class="btn s o" href="${esc(t.youtube)}" target="_blank" rel="noopener noreferrer">${ICON.yt} ${esc(t.youtube_handle || "YouTube")}</a>` : ""}${https(t.linkedin) ? `<a class="btn s o" href="${esc(t.linkedin)}" target="_blank" rel="noopener noreferrer">${ICON.in} LinkedIn</a>` : ""}</div></div></article>`;

// Tombol media sosial resmi (dipakai di berita yang diberi "sosmed: ya")
const socials = (site) => {
  const l = site.links;
  const b = (ic, t, h) => `<a class="btn s o" href="${esc(h)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(t)}">${ic} ${esc(t)}</a>`;
  return `<div class="sosmed" aria-label="Media sosial R4TB CyberTeam">${b(ICON.ig, "Instagram", l.instagram)}${b(ICON.yt, "YouTube", l.youtube)}${b(ICON.in, "LinkedIn", l.linkedin)}${b(ICON.wa, "WhatsApp Channel", l.whatsapp)}</div>`;
};

// ---------- BERANDA ----------
export function home(site, articles, events) {
  const l = site.links;
  const hero = `<header class="hero"><div class="w"><h1>Kami <span class="k">R4TB CyberTeam</span>.<br>Keamanan siber dari Aceh.</h1>
<p class="tp">› <span id="typ" data-words="Seminar &amp; Workshop|Capture The Flag|Penetration Testing|Bug Bounty|Ethical Hacker">Seminar &amp; Workshop</span><i class="cur">▍</i></p>
<p class="lead">R4TB CyberTeam adalah tim keamanan siber asal Aceh dengan jangkauan operasional saat ini di Banda Aceh. Kami aktif mengadakan seminar, mengikuti CTF, dan membantu mengamankan sistem.</p>
<div class="row"><a class="btn" href="${esc(l.youtube)}" rel="noopener">YouTube</a><a class="btn" href="${esc(l.whatsapp)}" rel="noopener">WhatsApp Channel</a><a class="btn" href="${esc(l.instagram)}" rel="noopener">Instagram</a><a class="btn" href="${esc(l.linkedin)}" rel="noopener">LinkedIn</a><a class="btn o" href="#kontak">Hubungi Kami</a></div></div></header>`;
  const about = section(`<h2>Tentang Kami</h2><div class="grid mid"><div><p><b>R4TB CyberTeam</b> adalah tim keamanan siber asal Aceh. Kami percaya keamanan siber bukan hanya urusan para ahli, melainkan kebutuhan semua orang, dari pelajar sampai perusahaan.</p><p>Kami belajar, berkompetisi, dan berbagi: menyelenggarakan seminar, ikut serta dalam CTF, serta membantu mengamankan sistem lewat layanan profesional. Jangkauan operasional kami saat ini hanya di Banda Aceh.</p></div>
<img class="photo" src="/img/fotoutama.jpg" alt="Dokumentasi kegiatan seminar R4TB CyberTeam" loading="lazy"></div>
<div class="grid mt"><div class="card"><h3>Edukasi</h3>Seminar dan workshop yang membumi untuk pelajar, kampus, dan umum.</div><div class="card"><h3>Kompetisi</h3>Ikut dan membuat CTF untuk mengasah kemampuan teknis.</div><div class="card"><h3>Layanan</h3>Pentest, pembuatan website, dan konsultasi keamanan.</div><div class="card"><h3>Komunitas</h3>Volunteer, kolaborasi, dan ruang tumbuh bersama.</div></div>`);
  const services = section(`<h2>Layanan &amp; Jasa</h2><div class="grid">
<div class="card"><h3>Seminar &amp; Workshop</h3>Penyelenggaraan seminar dan workshop keamanan siber.</div>
<div class="card"><h3>CTF</h3>Partisipasi perlombaan Capture The Flag dan jasa pembuatan CTF.</div>
<div class="card"><h3>Sponsorship Event</h3>Kolaborasi dan sponsorship untuk acara keamanan siber.</div>
<div class="card"><h3>Layanan Profesional</h3>Penetration Testing (Pentest), pembuatan website, konsultasi cybersecurity, serta kelas/pelatihan (courses).</div></div>`, "alt");
  const ex = (h, t, d) => `<a class="card lnk" href="${h}"><h3>${t}</h3>${d}</a>`;
  const explore = section(`<h2>Jelajahi</h2><div class="grid">${ex("/berita/", "Berita", "Cyber news, tips keamanan, dan laporan kegiatan tim.")}${ex("/events/", "Events", "Seminar dan acara R4TB CyberTeam di Banda Aceh.")}${ex("/ctf/", "Main CTF", "Arena CTF sedang disiapkan. To Be Continued…")}${ex("/vdp/", "Bug Bounty &amp; VDP", "Temukan celah di <code>*.r4tb.online</code> dan lapor dengan aman.")}${ex("/cfp/", "Call for Paper", "Jadi pemateri di seminar kami di Banda Aceh.")}${ex("/volunteer/", "Volunteer", "Bangun portofolio dan ikut mengurus event.")}${ex("/sponsor/", "Jadi Sponsor", "Dukung dan berkolaborasi dengan R4TB CyberTeam.")}${ex("/kontak/", "Kontak", "Email dan media sosial resmi kami.")}</div>`);
  const ev = events.length ? section(`<h2>Acara</h2><div class="grid">${events.map(eventCard).join("")}</div><p class="mt"><a href="/events/">Lihat semua acara →</a></p>`, "alt") : "";
  const news = articles.length ? section(`<h2>Berita Terbaru</h2><div class="grid">${articles.slice(0, 3).map(newsCard).join("")}</div><p class="mt"><a href="/berita/">Semua berita →</a></p>`) : "";
  const courses = section(`<h2>Katalog Courses</h2>${site.courses.length ? `<div class="grid">${site.courses.map((c) => `<div class="card"><h3>${esc(c.judul)}</h3>${esc(c.deskripsi)}</div>`).join("")}</div>` : '<div class="empty tbc"><h3>To Be Continued…</h3>Program belajar R4TB CyberTeam sedang disiapkan. Pantau kanal kami ya!</div>'}`, "alt");
  const faq = section(`<h2>Pertanyaan Umum</h2><div class="letter wide">${site.faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${inline(f.a)}</p></details>`).join("")}</div>`);
  const testi = section(`<h2>Apa kata orang-orang?</h2>${site.testimonials.length ? site.testimonials.map(testimonial).join("") : '<div class="empty">Belum ada rekomendasi yang ditampilkan.</div>'}`, "alt");
  const contact = `<section id="kontak"><div class="w"><h2>Butuh seminar atau layanan buka bug bounty perusahaan? Isi form ini</h2>${form(site, "kontak", "fc", "[R4TB] {kategori}: {perihal}",
    `<div class="k">Kepada Yth. Tim R4TB CyberTeam,</div>${sel("Kategori layanan", "kategori", ["Seminar", "Buka Bug Bounty", "Lapor Masalah"])}${field("Nama / Instansi", "name", 'required maxlength="120"')}${field("Email balasan", "email", 'type="email" required maxlength="150"')}${field("Perihal", "perihal", 'required maxlength="150"')}${area("Isi surat", "message", 3000)}<p>Hormat kami,<br>pengirim</p>`, "Kirim")}</div></section>`;
  return [hero, about, services, explore, ev, news, courses, sponsors(site), faq, testi, contact].join("\n");
}

// ---------- BERITA ----------
export const beritaIndex = (articles) => section(`<h2>Cyber News &amp; Aktivitas R4TB</h2><p class="mut">Kabar keamanan siber dan laporan kegiatan tim. Setiap berita punya halamannya sendiri.</p>${articles.length ? `<div class="grid">${articles.map(newsCard).join("")}</div>` : '<div class="empty">Belum ada berita.</div>'}`);

export function articlePage(site, a, all) {
  const url = `${site.url}/berita/${a.slug}/`;
  const others = all.filter((x) => x.slug !== a.slug).slice(0, 3);
  return section(`<nav class="crumb"><a href="/berita/">← Semua berita</a></nav>
<article class="art"><img class="nimg hero-img" src="${newsImg(a)}" alt="${a.gambar ? `Poster: ${esc(a.judul)}` : `Ilustrasi ${esc(TOPIC[a.topik] || "Umum")}`}" width="640" height="360">
<div class="meta"><span class="st">${esc(TOPIC[a.topik] || "Umum")}</span><small>${esc(a.penulis || "Tim R4TB CyberTeam")} · ${fmtDate(a.tanggal)}</small></div>
<h1>${esc(a.judul)}</h1><div class="prose">${md(a.body)}</div>${a.sosmed === "ya" ? socials(site) : ""}
<div class="row mt"><button class="btn s o" type="button" data-copy="${esc(url)}">Salin link</button><a class="btn s" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${encodeURIComponent(a.judul + " " + url)}">Bagikan ke WhatsApp</a></div></article>
${others.length ? `<h2 class="mt2">Berita lainnya</h2><div class="grid">${others.map(newsCard).join("")}</div>` : ""}`, "narrow-sec");
}

// ---------- EVENTS ----------
export const eventsIndex = (events) => section(`<h2>Events</h2><p class="mut">Acara R4TB CyberTeam di Banda Aceh. Lokasi dan jadwal lengkap diumumkan lewat kanal resmi.</p>${events.length ? `<div class="grid">${events.map(eventCard).join("")}</div>` : '<div class="empty">Belum ada acara.</div>'}`);

// Slider gambar (poster + ajakan gabung grup). Logika geser/otomatis ada di public/js/tiket.js
const slider = (list) => `<div class="slider" data-slider role="region" aria-roledescription="carousel" aria-label="Poster dan grup seminar"><div class="slides">${list.map((s, i) => {
  const img = `<img src="${esc(s.src)}" alt="${esc(s.alt)}" width="1920" height="1080"${i ? ' loading="lazy"' : ""}>`;
  return s.href
    ? `<a class="slide" href="${esc(s.href)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.alt)}">${img}</a>`
    : `<div class="slide">${img}</div>`;
}).join("")}</div><button class="sl-btn sl-prev" type="button" aria-label="Slide sebelumnya">‹</button><button class="sl-btn sl-next" type="button" aria-label="Slide berikutnya">›</button><div class="sl-dots"></div></div>`;

export function eventPage(site, e) {
  const url = `${site.url}/events/${e.slug}/`;
  const tix = e.tiket === "ya";
  const slides = [{ src: e.gambar || "/img/news/event.svg", alt: `Poster ${e.jenis} ${e.judul}` }];
  if (e.slide2) slides.push({ src: e.slide2, href: https(e.slide2link), alt: e.slide2alt || "Gabung ke grup WhatsApp acara" });
  const media = slides.length > 1 ? slider(slides) : `<img class="nimg hero-img" src="${esc(slides[0].src)}" alt="${esc(slides[0].alt)}" width="640" height="360">`;

  const ticket = tix ? `<div class="ticket" id="tiket"><div class="tmain"><small>TIKET ${esc(e.jenis).toUpperCase()}</small><h3>${esc(e.judul)}</h3><p>${ICON.pin} Lokasi: ${esc(e.lokasi)} · Jadwal: ${esc(e.tanggal)}</p></div><div class="tstub"><a class="btn" href="#form-tiket">Daftar Tiket</a></div></div>` : "";

  // Paket: Gratis dibuka, Standar masih "To Be Continued"
  const paket = tix ? `<h2 class="mt2" id="paket">Pilih Paket Tiket</h2>
<div class="grid paket"><div class="card pk"><div class="meta"><span class="st hot">Tersedia</span></div><h3>Paket Gratis</h3><p class="pk-price">Rp0</p>${li(["Akses seminar penuh", "Tiket digital dengan kode QR", "Tanpa makanan"])}<a class="btn" href="#form-tiket">Daftar Paket Gratis</a></div>
<div class="card pk off"><div class="meta"><span class="st">Segera</span></div><h3>Paket Standar</h3><p class="pk-price">To Be Continued…</p><p class="mut">Detail paket sedang disiapkan. Pantau kanal resmi kami ya!</p><button class="btn" type="button" disabled>To Be Continued…</button></div></div>` : "";

  // Alur tiket: daftar -> tiket QR -> data ke panitia -> scan -> verifikasi -> hasil
  const flow = tix ? `<h2 class="mt2" id="alur">Alur Tiket</h2>
<ol class="flow"><li><b>Daftar di web</b><span>Isi formulir tiket di halaman ini.</span></li>
<li><b>Dapat tiket QR digital</b><span>Kode QR langsung muncul. Unduh dan simpan.</span></li>
<li><b>Data masuk ke panitia</b><span>Data pendaftaran terkirim ke acara seminar.</span></li>
<li><b>Scan di lokasi</b><span>Tunjukkan QR kamu ke panitia saat tiba.</span></li>
<li><b>Verifikasi</b><span>Panitia mencocokkan kode dengan daftar peserta.</span></li>
<li><b>Hasil</b><span><i class="okk">Terdaftar</i> atau <i class="nok">Tidak terdaftar</i>.</span></li></ol>
<div class="card scan-note"><h3>Di mana tiket di-scan?</h3><p>Scan dilakukan panitia di <b>meja registrasi pintu masuk</b> lokasi seminar. Peserta cukup menunjukkan QR (di layar HP atau hasil cetak); panitia memindainya lewat halaman <a href="/verifikasi/">r4tb.online/verifikasi/</a>. Bila QR tidak terbaca, sebutkan kode tiketmu (R4TB-XXXXXX).</p></div>` : "";

  const reg = tix ? `<h2 class="mt2">Pendaftaran Tiket</h2><p class="mut">Isi data di bawah. Setelah terkirim kamu mendapat <b>tiket digital berkode QR</b>; unduh dan simpan, lalu tunjukkan ke panitia di lokasi. Panitia juga bisa menghubungi lewat email atau WhatsApp.</p>
<div data-ticket data-judul="${esc(e.jenis + ": " + e.judul)}" data-waktu="${esc(e.tanggal)}" data-lokasi="${esc(e.lokasi)}">${form(site, "tiket", "form-tiket", "[R4TB Tiket] {event} — {name} ({kode_pendaftaran})",
    `<input type="hidden" name="event" value="${esc(e.jenis + ": " + e.judul)}"><input type="hidden" name="kode_pendaftaran" value="">${field("Paket tiket", "paket", 'value="Gratis (tanpa makanan)" readonly')}${field("Nama lengkap", "name", 'required maxlength="120"')}${field("Email", "email", 'type="email" required maxlength="150"')}${field("No. WhatsApp", "whatsapp", 'type="tel" required maxlength="20"')}${field("Domisili (kota)", "domisili", 'required maxlength="120"')}${sel("Status", "status", ["Pelajar", "Mahasiswa", "Umum", "Profesional"])}${field("Sekolah / kampus / instansi", "instansi", 'required maxlength="150"')}${sel("Pengalaman cybersecurity", "level", ["Pemula", "Menengah", "Mahir"])}${consent("Data saya benar dan boleh dipakai R4TB CyberTeam untuk keperluan pendaftaran seminar.")}`, "Daftar Tiket")}<div class="tkt-out" id="tiket-hasil" hidden></div></div>
${https(e.dokumen) ? `<p class="mt"><a class="btn o" href="${esc(e.dokumen)}" target="_blank" rel="noopener noreferrer">Buka dokumen seminar</a></p>` : ""}` : "";

  return section(`<nav class="crumb"><a href="/events/">← Semua acara</a></nav>
<article class="art">${media}
<div class="meta"><span class="st">${esc(e.jenis)}</span><span class="st hot">${esc(e.status)}</span></div>
<h1>${esc(e.jenis)}: ${esc(e.judul)}</h1>
<div class="info"><div>${ICON.pin}<span><small>Lokasi</small><b>${esc(e.lokasi)}</b></span></div><div><span><small>Jadwal</small><b>${esc(e.tanggal)}</b></span></div><div><span><small>Penyelenggara</small><b>R4TB CyberTeam</b></span></div></div>
${ticket}${paket}<div class="prose">${md(e.body)}</div>
<div class="row mt"><button class="btn s o" type="button" data-copy="${esc(url)}">Salin link</button><a class="btn s" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${encodeURIComponent(e.jenis + ": " + e.judul + " " + url)}">Bagikan ke WhatsApp</a></div>${flow}${reg}</article>`, "narrow-sec");
}

// ---------- VERIFIKASI TIKET (khusus panitia) ----------
export const verifikasi = () => section(`<nav class="crumb"><a href="/events/build-an-ethical-hacker/">← Halaman seminar</a></nav><h2>Verifikasi Tiket Seminar</h2>
<p class="mut">Khusus panitia. Scan QR tiket atau ketik kodenya untuk mengecek apakah peserta <b>terdaftar</b>. Daftar peserta disimpan hanya di perangkat ini dan tidak diunggah ke mana pun.</p>
<details class="card guide" open><summary><b>Panduan panitia: di mana dan bagaimana scan QR</b></summary>
<ol><li><b>Tempat scan:</b> meja registrasi di pintu masuk lokasi seminar. Satu HP atau laptop per meja, dengan internet saat halaman pertama kali dibuka. Pakai Chrome (Android) agar kamera bisa dipakai langsung di halaman ini.</li>
<li><b>Sebelum acara:</b> kumpulkan kode peserta dari email pendaftaran (subjek <code>[R4TB Tiket] ... (R4TB-XXXXXX)</code>), tempel ke kolom <i>Daftar peserta</i> di bawah, lalu klik <i>Simpan daftar</i>. Ulangi di setiap perangkat yang dipakai scan.</li>
<li><b>Saat peserta datang:</b> klik <i>Buka kamera &amp; scan</i>, arahkan ke QR di HP atau cetakan peserta (jarak sekitar 15-30 cm).</li>
<li><b>Baca hasilnya:</b> <span class="okk">hijau TERDAFTAR</span> berarti silakan masuk (klik <i>Tandai hadir</i>); <span class="wrn">kuning SUDAH CHECK-IN</span> berarti tiket sudah dipakai, panggil koordinator; <span class="nok">merah TIDAK TERDAFTAR</span> berarti cek ejaan kode atau arahkan ke koordinator.</li>
<li><b>Cadangan:</b> kalau kamera di halaman tidak jalan (mis. iPhone), scan QR dengan kamera bawaan HP: halaman ini terbuka sendiri dan langsung memeriksa. Atau ketik kode tiket di kolom bawah.</li>
<li><b>Setelah acara:</b> klik <i>Ekspor kehadiran (CSV)</i> untuk menyimpan daftar yang hadir.</li></ol>
<div class="selfqr"><canvas id="vqr" width="160" height="160" aria-label="QR halaman verifikasi"></canvas><p class="mut">Scan untuk membuka halaman ini di HP panitia lain.</p></div></details>
<div class="verif" data-verif>
<div class="vres" id="vres" role="status" aria-live="polite"><span class="vtag">SIAP SCAN</span><p class="vinfo">Scan QR tiket atau ketik kode di bawah.</p><button class="btn" type="button" id="vhadir" hidden>Tandai hadir</button></div>
<div class="row"><button class="btn" type="button" id="vscan">Buka kamera &amp; scan</button><button class="btn o" type="button" id="vstop" hidden>Tutup kamera</button></div>
<video id="vvid" playsinline muted hidden></video>
<label>Kode tiket<input id="vcode" placeholder="R4TB-XXXXXX" maxlength="200" autocomplete="off" autocapitalize="characters"></label>
<div class="row"><button class="btn" type="button" id="vcheck">Cek kode</button></div>
<label class="chk"><input type="checkbox" id="vauto"> Tandai hadir otomatis jika terdaftar</label>
<h3 class="mt2">Daftar peserta terdaftar</h3>
<p class="mut">Tempel kode dari email pendaftaran, satu per baris dan boleh diikuti nama, mis. <code>R4TB-ABC234, Budi</code>.</p>
<label>Daftar peserta<textarea id="vlist" placeholder="R4TB-ABC234, Nama Peserta"></textarea></label>
<div class="row"><button class="btn" type="button" id="vsave">Simpan daftar</button><button class="btn o" type="button" id="vexport">Ekspor kehadiran (CSV)</button><button class="btn o" type="button" id="vreset">Hapus semua data</button></div>
<p class="mut" id="vstat" role="status"></p></div>`, "narrow-sec");

// ---------- VDP & pelaporan ----------
export const vdp = () => section(`<h2>Bug Bounty &amp; Vulnerability Disclosure Program</h2>
<p>R4TB CyberTeam menghargai peneliti keamanan yang melapor dengan itikad baik. Halaman ini menjelaskan ruang lingkup, aturan, dan cara melapor.</p>
<div class="row"><a class="btn" href="/vdp/lapor/">Laporkan Kerentanan</a></div>
<div class="grid mt">
<div class="card"><h3>In-Scope</h3><code>*.r4tb.online</code><p>Domain utama <code>r4tb.online</code> dan <b>seluruh subdomainnya</b> (wildcard), beserta semua halaman dan endpoint-nya (mis. <code>/berita/</code>, <code>/events/</code>, <code>/volunteer/</code>).</p></div>
<div class="card"><h3>Out-of-Scope</h3>${li(["Infrastruktur penyedia pihak ketiga (hosting, DNS, layanan form)", "Akun media sosial R4TB", "Domain lain di luar <code>*.r4tb.online</code>"])}</div>
<div class="card"><h3>Temuan yang kami cari</h3>${li(["XSS, injeksi, dan CSRF dengan dampak nyata", "Penyalahgunaan formulir (mis. injeksi header email) yang berdampak nyata", "Kebocoran kunci rahasia atau data sensitif", "Kesalahan konfigurasi keamanan yang bisa dieksploitasi"])}</div>
<div class="card"><h3>Tidak dihitung</h3>${li(["Laporan scanner otomatis tanpa bukti dampak", "Missing header tanpa eksploitasi", "Self-XSS dan clickjacking pada halaman tanpa aksi sensitif", "Spam atau saran praktik terbaik tanpa kerentanan"])}</div>
<div class="card"><h3>Dilarang</h3>${li(["DoS/DDoS, spam form, dan brute force masif", "Mengakses, mengubah, atau menghapus data pihak lain", "Social engineering dan phishing terhadap tim/volunteer", "Menyebarkan temuan sebelum kami perbaiki"])}</div>
<div class="card"><h3>Cara melapor</h3><p>Gunakan <a href="/vdp/lapor/">halaman pelaporan khusus</a> (bisa melampirkan bukti). Sertakan:</p>${li(["URL/endpoint terdampak", "Langkah reproduksi dan bukti (PoC/tangkapan layar)", "Dampak yang Anda perkirakan", "Nama/handle untuk Hall of Fame (opsional)"])}</div>
<div class="card"><h3>Proses &amp; target waktu</h3>${li(["Konfirmasi laporan: target 3 hari kerja", "Triase dan validasi, lalu perbaikan", "Kabar perkembangan kepada pelapor", "Kredit di Hall of Fame setelah diperbaiki"])}</div>
<div class="card"><h3>Apresiasi</h3>Apresiasi berupa pengakuan Hall of Fame dan sertifikat apresiasi yang bagus untuk portofolio. Serta, mendapatkan hak atau undangan eksklusif dari R4TB CyberTeam pada acara-acara tertentu.</div>
<div class="card"><h3>Safe harbor</h3>Riset itikad baik yang mengikuti kebijakan ini tidak akan kami tindak secara hukum. Hentikan pengujian dan hubungi kami jika tidak yakin sesuatu termasuk scope.</div></div>
<h2 class="mt2">Hall of Fame</h2><div class="empty">Belum ada peneliti yang tercatat.</div>`);

export const vdpReport = (site) => section(`<nav class="crumb"><a href="/vdp/">← Kebijakan VDP</a></nav><h2>Lapor Kerentanan</h2>
<p class="mut">Sebelum melapor, pastikan temuan Anda ada di scope (<code>*.r4tb.online</code>, seluruh subdomain) dan diuji tanpa melanggar aturan di <a href="/vdp/">kebijakan VDP</a>. Laporan ini hanya dibaca tim keamanan R4TB.</p>
${form(site, "vdp", "fvdp", "[R4TB VDP] [{tingkat}] {jenis} — {url}",
  `${field("Nama / handle", "name", 'required maxlength="120"')}${field("Email (untuk balasan)", "email", 'type="email" required maxlength="150"')}
${sel("Jenis kerentanan", "jenis", ["XSS", "Injeksi", "CSRF", "Autentikasi / otorisasi", "Kebocoran data / kunci rahasia", "Penyalahgunaan formulir", "Konfigurasi keamanan", "Lainnya"])}
${sel("Perkiraan tingkat keparahan", "tingkat", ["Rendah", "Sedang", "Tinggi", "Kritis"])}
${field("URL / endpoint terdampak", "url", 'required maxlength="300" placeholder="https://(sub)domain.r4tb.online/..."')}
${area("Deskripsi kerentanan", "deskripsi", 4000)}${area("Langkah reproduksi", "langkah", 4000)}${area("Dampak yang mungkin terjadi", "dampak", 2000)}${area("Saran perbaikan (opsional)", "saran", 2000, "")}
${field("Link bukti (Drive, Gist, Imgur, dll.) — opsional", "link_bukti", 'type="url" maxlength="300" placeholder="https://..."')}
<label>Lampiran bukti (opsional, maks 5 MB: png, jpg, pdf, txt, zip)<input type="file" name="attachment" accept=".png,.jpg,.jpeg,.pdf,.txt,.zip"></label>
<small class="mut">Jangan melampirkan data pribadi pihak lain. Bila lampiran gagal terkirim, gunakan kolom link bukti di atas.</small>
<label class="chk"><input type="checkbox" name="hof"> Boleh mencantumkan nama/handle saya di Hall of Fame bila laporan valid.</label>
${consent("Saya menguji sesuai aturan VDP dan tidak mengakses atau mengubah data pihak lain.")}`, "Kirim Laporan")}`);

// ---------- CFP ----------
export const cfp = (site) => section(`<h2>Call for Paper</h2><p>Ingin jadi pemateri di seminar R4TB CyberTeam di <b>Banda Aceh</b>? Kirim proposal Anda.</p>
<div class="grid"><div class="card"><h3>Topik yang diminati</h3>${li(["Keamanan aplikasi web dan mobile", "Bug bounty dan penulisan laporan", "CTF dan pembelajaran hacking beretika", "Digital forensics, OSINT, dan incident response", "Kesadaran keamanan siber untuk pelajar dan masyarakat umum"])}</div>
<div class="card"><h3>Ketentuan</h3>${li(["Materi orisinal dan relevan untuk audiens seminar", "Tidak berisi eksploitasi terhadap target nyata tanpa izin", "Tidak bersifat promosi produk berlebihan", "Bahasa Indonesia atau Inggris"])}</div>
<div class="card"><h3>Alur</h3>${li(["Isi dan kirim formulir di bawah", "Panitia mengkurasi abstrak", "Pemateri terpilih dihubungi lewat email/kontak", "Detail jadwal dan teknis dikonfirmasi panitia"])}</div></div>
<div class="mt">${form(site, "cfp", "fcfp", "[R4TB CFP] {judul} — {name} ({instansi})", `${field("Nama lengkap", "name", 'required maxlength="120"')}${field("Email", "email", 'type="email" required maxlength="150"')}${field("No. WhatsApp (opsional)", "whatsapp", 'type="tel" maxlength="20"')}${field("Nama instansi / sekolah / perusahaan", "instansi", 'required maxlength="150"')}${field("Jabatan / peran (opsional)", "jabatan", 'maxlength="120" placeholder="mis. Siswa kelas 12, Security Engineer, Dosen"')}${sel("Status", "status", ["Pelajar", "Mahasiswa", "Profesional", "Guru / Dosen", "Komunitas"])}${field("Domisili (kota)", "domisili", 'required maxlength="120"')}${field("Judul materi", "judul", 'required maxlength="150"')}${area("Abstrak topik", "abstrak", 3000)}${area("Bio singkat pembicara", "bio", 1500)}${area("Media sosial / portofolio", "sosmed_portofolio", 600, "required", 'placeholder="Tempel link: LinkedIn, Instagram, GitHub, website portofolio, dll. (satu per baris)"')}${consent("Data saya benar dan boleh dipakai R4TB CyberTeam untuk kurasi Call for Paper.")}`, "Kirim CFP", docBtn("/dokumen/dokumen-cfp-r4tb-cyberteam.pdf", "Buka dokumen CFP"))}</div>`);

// ---------- VOLUNTEER ----------
export function volunteer(site, events) {
  const opts = [...events.map((e) => ({ v: `${e.jenis} — ${e.judul}`, t: `${e.jenis}: ${e.judul}`, slug: e.slug, d: `Bantu mengurus ${e.jenis.toLowerCase()} “${e.judul}”: registrasi, perlengkapan, dokumentasi, atau jadi MC.` })),
    { v: "CTF", t: "CTF", d: "Jadi panitia lomba CTF: mendampingi peserta, menjaga arena, dan membantu tim soal." },
    { v: "Webinar", t: "Webinar", d: "Dukung webinar online sebagai moderator, MC, atau operator." }];
  return section(`<h2>Mau jadi volunteer? Ayo gabung!</h2>
<div class="grid"><div class="card"><h3>Personal branding</h3>Bangun nama dan jejak kontribusimu di komunitas keamanan siber.</div><div class="card"><h3>Memperkuat portofolio</h3>Pengalaman mengurus event jadi bukti nyata yang bisa kamu tunjukkan.</div><div class="card"><h3>Akses event istimewa</h3>Dapatkan akses ke event istimewa R4TB CyberTeam.</div></div>
<h3 class="mt2">Pilih event</h3><div class="grid">${opts.map((o) => `<div class="card"><h3>${esc(o.t)}</h3>${esc(o.d)}<p><button class="btn" type="button" data-pick="${esc(o.v)}">Jadi Volunteer</button></p></div>`).join("")}</div>
<h3 class="mt2">Formulir Volunteer</h3><p class="mut">Ada pertanyaan? Email ${mail(site.emails.volunteer)}.</p>
${form(site, "volunteer", "fv", "[R4TB Volunteer] {event} — {name}", `<label>Event yang dipilih<select name="event" id="vev" required>${opts.map((o) => `<option${o.slug ? ` data-slug="${o.slug}"` : ""}>${esc(o.v)}</option>`).join("")}</select></label>
${sel("Peran", "peran", ["Panitia", "MC"])}${field("Nama lengkap", "name", 'required maxlength="120"')}${field("Email", "email", 'type="email" required maxlength="150"')}${field("No. WhatsApp", "whatsapp", 'type="tel" required maxlength="20"')}${field("Domisili", "domisili", 'required maxlength="120"')}${field("Sekolah / kampus / instansi", "instansi", 'required maxlength="150"')}${area("Keahlian &amp; pengalaman", "pengalaman")}${area("Kenapa ingin jadi volunteer?", "motivasi")}${field("Link portofolio", "portofolio", 'type="url" required maxlength="300" placeholder="https://..."')}<small class="mut">GitHub, Google Drive, LinkedIn, Instagram, dan sejenisnya. Pastikan link bisa dibuka.</small>
${consent("Data saya benar dan boleh dipakai R4TB CyberTeam untuk seleksi volunteer.")}`, "Kirim Pendaftaran", docBtn("/dokumen/dokumen-volunteer-r4tb-cyberteam.pdf", "Buka dokumen volunteer"))}`);
}

// ---------- SPONSOR ----------
export const sponsorPage = (site) => {
  const current = activeSponsors(site);
  return section(`<h2>Jadi Sponsor &amp; Kolaborator</h2><p>Dukung kegiatan R4TB CyberTeam di Banda Aceh dan ikut membangun ekosistem keamanan siber. Isi formulir di bawah, lalu tim kami akan menghubungi untuk membahas bentuk kerja samanya.</p>
<div class="grid"><div class="card"><h3>Bentuk dukungan</h3>${li(["Dana atau pendanaan acara", "Produk atau layanan", "Tempat / venue", "Media partner", "Bentuk kolaborasi lainnya"])}</div>
<div class="card"><h3>Prosesnya</h3>${li(["Isi dan kirim formulir", "Tim kami menghubungi lewat email/WhatsApp", "Diskusi bentuk kerja sama", "Kesepakatan dan pelaksanaan"])}</div>
<div class="card"><h3>Sponsor kami saat ini</h3>${current.length ? li(current.map((s) => esc(s.name))) : "Belum ada."}</div></div>
<div class="mt">${form(site, "sponsor", "fsp", "[R4TB Sponsor] {organisasi} — {dukungan}", `${field("Nama perusahaan / organisasi / komunitas", "organisasi", 'required maxlength="150"')}${field("Nama penanggung jawab (PIC)", "name", 'required maxlength="120"')}${field("Jabatan", "jabatan", 'maxlength="100"')}${field("Email", "email", 'type="email" required maxlength="150"')}${field("No. WhatsApp", "whatsapp", 'type="tel" required maxlength="20"')}${field("Website / media sosial", "website", 'maxlength="300" placeholder="https://..."')}
${sel("Bentuk dukungan", "dukungan", ["Dana", "Produk / layanan", "Tempat / venue", "Media partner", "Lainnya"])}${sel("Acara yang ingin didukung", "acara", ["Seminar: Build An Ethical Hacker", "CTF", "Webinar", "Semua acara / umum"])}${field("Perkiraan bentuk / nilai dukungan", "nilai", 'maxlength="200" placeholder="mis. nominal atau jenis barang"')}${area("Pesan / rencana kolaborasi", "pesan", 3000)}${field("Link proposal atau company profile (opsional)", "proposal", 'type="url" maxlength="300" placeholder="https://..."')}${field("Link logo untuk ditampilkan (opsional)", "logo", 'type="url" maxlength="300" placeholder="https://..."')}
${consent("Data saya benar dan boleh dipakai R4TB CyberTeam untuk keperluan kerja sama.")}`, "Kirim Pengajuan Sponsor", docBtn("/dokumen/dokumen-sponsor-r4tb-cyberteam.pdf", "Buka dokumen sponsor"))}</div>`);
};

// ---------- KONTAK ----------
export const kontak = (site) => {
  const l = site.links, c = (ic, t, body) => `<div class="card cc">${ic}<div><h3>${t}</h3>${body}</div></div>`;
  return section(`<h2>Kontak</h2><p class="mut">Hubungi R4TB CyberTeam lewat email atau media sosial resmi kami.</p>
<h3>Email</h3><div class="grid">${c(ICON.mail, "Umum &amp; admin", `${mail(site.emails.admin)}<p class="mut">Pertanyaan, seminar, sponsor, dan kerja sama.</p>`)}${c(ICON.mail, "Volunteer", `${mail(site.emails.volunteer)}<p class="mut">Pertanyaan seputar pendaftaran volunteer.</p>`)}</div>
<h3 class="mt2">Media sosial</h3><div class="grid">${c(ICON.yt, "YouTube", `<a href="${esc(l.youtube)}" target="_blank" rel="noopener noreferrer">@r4tb.cyberteam</a>`)}${c(ICON.wa, "WhatsApp Channel", `<a href="${esc(l.whatsapp)}" target="_blank" rel="noopener noreferrer">R4TB CyberTeam</a>`)}${c(ICON.ig, "Instagram", `<a href="${esc(l.instagram)}" target="_blank" rel="noopener noreferrer">@r4tb.cyberteam</a>`)}${c(ICON.in, "LinkedIn", `<a href="${esc(l.linkedin)}" target="_blank" rel="noopener noreferrer">R4TB CyberTeam</a>`)}</div>
<h3 class="mt2">Keperluan lain</h3><div class="row"><a class="btn o" href="/#kontak">Kirim surat lewat formulir</a><a class="btn o" href="/volunteer/">Jadi volunteer</a><a class="btn o" href="/sponsor/">Jadi sponsor</a><a class="btn o" href="/vdp/lapor/">Lapor kerentanan</a></div>`);
};

// ---------- CTF (To Be Continued) & 404 ----------
export const ctf = (site) => section(`<div class="c tbc-page"><svg class="tbcflag" viewBox="0 0 64 64" width="96" height="96"><path d="M14 56V8" stroke="#8ce01d" stroke-width="4" stroke-linecap="round"/><path d="M14 10c10-6 18 6 32 0v24c-14 6-22-6-32 0z" fill="#389b4888" stroke="#8ce01d" stroke-width="3" stroke-linejoin="round"/></svg>
<h2 class="tbcbig">TO BE CONTINUED…</h2><p class="mut lim">Arena CTF R4TB CyberTeam sedang kami siapkan. Soal, aturan main, dan jadwalnya akan diumumkan lewat kanal resmi.</p>
<div class="row center"><a class="btn" href="${esc(site.links.youtube)}" rel="noopener">YouTube</a><a class="btn" href="${esc(site.links.whatsapp)}" rel="noopener">WhatsApp Channel</a><a class="btn" href="${esc(site.links.instagram)}" rel="noopener">Instagram</a><a class="btn" href="${esc(site.links.linkedin)}" rel="noopener">LinkedIn</a></div></div>`);

export const notFound = () => section(`<div class="c tbc-page"><h2 class="tbcbig">404</h2><p class="mut">Halaman tidak ditemukan.</p><a class="btn" href="/">Kembali ke beranda</a></div>`);
