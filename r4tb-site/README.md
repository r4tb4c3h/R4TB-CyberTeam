# R4TB CyberTeam — r4tb.online

Situs statis untuk **satu domain: `r4tb.online`**. Tanpa server, tanpa database, tanpa login/admin.
Konten ditulis sebagai file → `npm run build` membuat folder `dist/` → `dist/` di-upload ke hosting.

| Halaman | Alamat |
|---|---|
| Beranda | `/` |
| Berita (1 halaman per berita) | `/berita/` · `/berita/<nama>/` |
| Events + tiket seminar | `/events/` · `/events/build-an-ethical-hacker/` |
| CTF | https://hack.r4tb.online (subdomain; `/ctf/` dialihkan lewat `public/_redirects`) |
| Bug Bounty & VDP · Pelaporan | `/vdp/` · `/vdp/lapor/` |
| Call for Paper · Volunteer · Sponsor · Kontak | `/cfp/` · `/volunteer/` · `/sponsor/` · `/kontak/` |

---

## 1. Mengecek di Visual Studio Code

Butuh: **Node.js 18+** (nodejs.org) dan VS Code. Buka folder `r4tb-site` di VS Code, lalu buka terminal (`Ctrl+``).

### Opsi A — paling mudah (tanpa ekstensi)
```
npm run dev
```
Buka **http://127.0.0.1:8080**. Setiap kali Anda menyimpan file di `content/` atau `public/`, situs dibangun ulang dan browser **reload otomatis**. Hentikan dengan `Ctrl+C`.

### Opsi B — dengan ekstensi Live Server
1. Pasang ekstensi **Live Server** (Ritwick Dey). VS Code akan menawarkannya otomatis.
2. Di terminal: `npm run watch` (membangun ulang `dist/` setiap ada perubahan; biarkan berjalan).
3. Klik kanan `dist/index.html` → **Open with Live Server**. Pengaturan `.vscode/settings.json` sudah menjadikan `dist` sebagai akar situs.

⚠️ Jangan membuka `dist/index.html` dengan klik dua kali (alamat `file://`): CSS dan gambar tidak akan muncul karena situs memakai alamat akar (`/css/...`).
ℹ️ Mengirim form saat tes lokal benar-benar mengirim email ke kotak masuk Anda.

---

## 2. Struktur folder
```
r4tb-site/
├─ content/                 ← SEMUA teks yang sering Anda ubah
│  ├─ site.json             sponsor, rekomendasi, FAQ, courses, email, kunci form
│  ├─ berita/*.md           1 file = 1 halaman berita
│  └─ events/*.md           1 file = 1 halaman acara
├─ public/                  ← file statis (disalin ke dist/)
│  ├─ css/style.css · js/main.js
│  ├─ img/                  logo, foto, ilustrasi (img/news/*.svg)
│  └─ _headers · CNAME · robots.txt · .well-known/security.txt
├─ build/                   ← pembuat halaman (jarang disentuh)
│  ├─ index.mjs  pages.mjs  layout.mjs  lib.mjs  dev.mjs
├─ dist/                    ← HASIL BUILD (yang di-upload)
└─ package.json
```

## 3. Cara mengubah isi
- **Berita baru:** buat `content/berita/judul-singkat.md` (nama file: huruf kecil, angka, minus):
  ```
  ---
  judul: Judul berita
  tanggal: 2026-12-05
  topik: keamanan        (keamanan | phishing | ctf | bug | kegiatan | umum)
  penulis: Tim R4TB CyberTeam
  ---
  Paragraf biasa. **Tebal**, [tautan](https://contoh.com).

  - poin satu
  - poin dua
  ```
  Ilustrasi dipilih otomatis dari `topik`. Tambah `draft: true` untuk menyembunyikan.
- **Acara baru:** salin `content/events/build-an-ethical-hacker.md`. Isi `lokasi:` dan `tanggal:` bila sudah pasti. `tiket: ya` menampilkan tiket + formulir pendaftaran; `gambar:` menentukan foto.
- **Sponsor, rekomendasi, FAQ, courses, email, tagline:** `content/site.json`. Set `"enabled": false` pada sponsor untuk menyembunyikannya sementara tanpa menghapus datanya; hapus properti itu atau set `true` untuk menampilkannya kembali. `courses: []` = "To Be Continued".
- Setelah mengubah file: `npm run build` (atau biarkan `npm run dev` berjalan).

---

## 4. ✅ Yang HARUS Anda siapkan manual

| # | Kebutuhan | Status |
|---|---|---|
| 1 | **Web3Forms Access Key** (pengirim form → email) | Sudah terpasang di `site.json` (`formKeys.default`) |
| 2 | Kotak masuk `admin@r4tb.online` dan `volunter@r4tb.online` | Anda sudah punya |
| 3 | Akun **Cloudflare** (gratis) untuk hosting | Perlu dibuat |
| 4 | Ganti **nameserver** domain ke Cloudflare | Perlu dilakukan di registrar |
| 5 | Node.js 18+ di komputer Anda (hanya jika build sendiri) | Opsional |

Tidak ada API key rahasia, secret cookie, atau database yang perlu dibuat.

### Form & email (Web3Forms)
- **Satu Access Key = satu email penerima**, yaitu email yang dipakai mendaftar di web3forms.com. Saat ini semua form (kontak, tiket, volunteer, CFP, sponsor, laporan VDP) memakai satu kunci yang sama, jadi semuanya masuk ke satu kotak.
- Ingin memisahkan? Daftar kunci baru di web3forms.com dengan email tujuan masing-masing (mis. `volunter@r4tb.online` untuk volunteer), lalu tempel di `content/site.json` bagian `formKeys` (`volunteer`, `tiket`, `sponsor`, `cfp`, `vdp`, `kontak`). Yang dikosongkan memakai `default`.
- Access Key memang terlihat di kode halaman (sifat Web3Forms). Bila dashboard Anda menyediakan pembatasan domain, batasi ke `r4tb.online`.
- **Upload file di laporan VDP:** lampiran file di Web3Forms umumnya hanya tersedia di paket berbayar. Jika paket Anda tidak mendukung, form akan menampilkan pesan gagal dan menyarankan memakai kolom **link bukti** (sudah disediakan) atau email. Jika tidak ingin ada upload, hapus baris `type="file"` di fungsi `vdpReport` pada `build/pages.mjs`.
- **Kode pendaftaran tiket** (`R4TB-XXXXXX`) hanyalah nomor referensi yang dikirim ke email panitia. Tiket baru sah setelah panitia mengonfirmasi ke pendaftar secara manual.

### Deploy ke Cloudflare Pages
1. Buka folder `dist/` hasil build terbaru (jalankan `npm run build` bila Anda mengubah sesuatu).
2. Cloudflare → **Workers & Pages → Create → Pages → Upload assets** → beri nama proyek → seret folder `dist/` → **Deploy**.
   *(Alternatif otomatis: push repo ke GitHub, lalu Cloudflare Pages → Connect to Git, Build command `npm run build`, Output directory `dist`.)*
3. Cloudflare → **Add a site** → `r4tb.online` → paket **Free**. Anda diberi 2 nameserver.
4. Di registrar tempat Anda membeli domain: ganti **nameserver** ke dua nameserver Cloudflare, simpan. Propagasi sampai beberapa jam.
5. Cloudflare Pages → proyek Anda → **Custom domains** → tambahkan `r4tb.online`. DNS dan HTTPS dibuat otomatis.
6. Cek: `https://r4tb.online`, `/events/build-an-ethical-hacker/`, kirim satu form uji, dan lihat apakah email masuk.
7. Update berikutnya: build ulang, lalu upload `dist/` lagi (atau cukup `git push` bila memakai Git).

---

## 5. Catatan
- **Tagline:** "Running For The Best" (di `site.json` → `tagline`).
- **Event seminar:** lokasi dan jadwal masih "Coming soon"; ubah di `content/events/build-an-ethical-hacker.md`.
- **Isi draf yang perlu Anda cek:** target respons VDP ("3 hari kerja") dan "apresiasi non-uang" (fungsi `vdp` di `build/pages.mjs`).
- **Foto Wayis** sudah diburamkan wajahnya (`public/img/wayis.jpg`). Simpan foto aslinya terpisah.
- **CCA** belum punya tautan; tambah `"url": "https://..."` di `site.json` bila sudah ada.
- `security.txt` kedaluwarsa 2027-06-30; perbarui tanggalnya sebelum itu.


---

## Revisi Desember 2026 (seminar "Build An Ethical Hacker")

**Preview cepat:** `npm run dev` lalu buka http://127.0.0.1:8080 (tidak perlu `npm install`, proyek ini tanpa dependensi; cukup Node.js 18+).
Alternatif Live Server: `npm run watch`, lalu klik kanan `dist/index.html` > Open with Live Server.

Yang ditambahkan:
- **Sponsor**: animasi mengambang yang berhenti saat disentuh mouse (`public/css/revisi.css`).
- **Event seminar**: jadwal/lokasi baru, slider poster + ajakan gabung grup WhatsApp, Paket Standar (gratis, makanan tersedia), alur tiket, tombol "Buka dokumen seminar". Semua diatur dari `content/events/build-an-ethical-hacker.md` (field `gambar`, `slide2`, `slide2link`, `dokumen`).
- **Berita**: field baru `gambar:` (gambar sampul sendiri) dan `sosmed: ya` (tombol Instagram, YouTube, LinkedIn, WhatsApp Channel).

### Pembaruan 16 Desember 2026
- **Jadwal seminar**: Coming Soon (tidak jadi 27 Desember 2026). Lokasi: Ruang Inkubator Bisnis USK.
- **Scope VDP**: wildcard `*.r4tb.online` (semua subdomain).
- **Dokumen** (folder `public/dokumen/`): `dokumen-volunteer-r4tb-cyberteam.pdf`, `dokumen-cfp-r4tb-cyberteam.pdf`, `dokumen-sponsor-r4tb-cyberteam.pdf`. Tombolnya ada di samping tombol kirim pada form Volunteer, CFP, dan Sponsor. Untuk mengganti isi, timpa file PDF dengan nama yang sama.
- **Form CFP**: tambahan nama instansi/sekolah/perusahaan, jabatan, status, domisili, dan persetujuan data.
- **Menu hamburger** untuk layar sempit (di bawah 1100 px), logika di `public/js/ui.js`, gaya di `public/css/revisi.css`.

### Catatan teknis menu (16 Desember 2026)
Gaya menu hamburger kini ditaruh langsung di `<head>` (`build/layout.mjs`, konstanta `NAV_CSS`) dan file CSS/JS diberi versi otomatis (`?v=...`). Jadi menu tetap rapi walau `revisi.css` atau JavaScript gagal dimuat, dan HP tidak memakai CSS lama dari cache setelah deploy ulang.


### Pembaruan 17 Desember 2026
- **Pendaftaran seminar** kini lewat satu tombol yang membuka Google Form (`formulir:` di `content/events/build-an-ethical-hacker.md`). Form tiket di situs, tiket QR, dan halaman `/verifikasi/` dihapus.
- **Kuota 40 peserta**: peringatan di halaman acara (field `kuota:`), kartu acara, berita, dan FAQ.
- **Lokasi**: Ruang Inkubator Bisnis USK. **Sponsor baru**: Universitas Syiah Kuala (`public/img/usk.png`, tautan usk.ac.id).

### Pengumuman 17 Desember 2026
- **Pengumuman resmi** (seminar diundur) diatur di `content/site.json` > `pengumuman` (`aktif: false` untuk mematikan). Tampil di halaman acara bila `pengumuman: ya` di file acara, plus strip di beranda dan catatan di kartu acara (`catatan:`).
- **Jadwal seminar** kini "To Be Continued" (field `tanggal:` di file acara). Setelah tanggal final: ubah `tanggal:`, poster (`public/img/seminar-poster.jpg`), gambar `grup-seminar.jpg`, lalu matikan pengumuman.

### Pembaruan 18 Desember 2026
- **Tentang Kami** di beranda diatur dari `content/site.json` > `tentang` (daftar paragraf, mendukung **tebal**).
- **Judul sponsor**: "PARTNERSHIP DAN SPONSORSHIP KAMI" + "Terima kasih kepada:". Sponsor baru: SMK Negeri 5 Telkom Banda Aceh.
- **Katalog Courses** dari `content/site.json` > `courses` (`judul`, `gambar`, `meta`, `tombol`, `url`).
- File yang tidak terpakai dihapus (logo sponsor mentah dan gambar lama). Logo sponsor kini hanya versi kartu `public/img/sponsor-*.png`.

### Jumlah file
Folder `dist/` adalah hasil build, jadi tidak ikut dikirim ke repo/zip (sudah ada di `.gitignore`). Jalankan `npm run build` (atau `npm run dev`) untuk membuatnya. Sumber proyek hanya sekitar 51 file.

### Cache gambar
Alamat gambar di HTML otomatis diberi versi (`/img/nama.jpg?v=<hash>`) saat build (`build/index.mjs`). Jadi kalau sebuah gambar diganti (walau namanya sama), browser dan Cloudflare langsung mengambil yang baru, tanpa menunggu cache 7 hari habis. Tinggal build ulang dan deploy.

### Pembaruan 19 Desember 2026
- **CTF** dipindah ke subdomain https://hack.r4tb.online. Halaman `/ctf/` dihapus; menu, kartu beranda, dan FAQ mengarah ke subdomain, dan alamat lama dialihkan (301) lewat `public/_redirects` (berlaku di Cloudflare Pages, bukan di `npm run dev`). Alamat subdomain diatur di `content/site.json` > `links.ctf`.
- **Form kontak** di beranda: judul "Ada saran atau butuh layanan? Isi form ini", kategori Saran / Layanan / Lapor Masalah, ditambah kolom Nama Lengkap.

### Seminar "Coming Soon" (26 Desember 2026)
- Jadwal, status, poster, dan slide grup kini "Coming Soon". Pengumuman resmi (`content/site.json` > `pengumuman`) menyatakan seminar belum jadi dilaksanakan pada 27 Desember.
- **Pendaftaran ditutup sementara** lewat `pendaftaran: tutup` di `content/events/build-an-ethical-hacker.md` (tombol jadi "Coming Soon", peringatan kuota disembunyikan). Untuk membuka lagi: hapus baris itu, isi `tanggal:`, `status:`, ganti poster, dan matikan pengumuman (`aktif: false`).
