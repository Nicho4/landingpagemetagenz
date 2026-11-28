# DESIGN.md — MetaGenz Bukit Carmel

## Identity
- **Brand:** MetaGenz (Metanoia Generationz), komunitas youth GBT Bukit Carmel, Surabaya.
- **Audience:** Pelajar, mahasiswa, dan pekerja muda Gen Z di Surabaya yang mencari komunitas gereja yang hangat, jujur, dan terbuka.
- **Voice:** Hangat, percakapan alami Bahasa Indonesia dengan istilah sehari-hari Gen Z seperlunya, tanpa jargon korporat atau buzzword pemasaran.
- **Visual Language:** Warm analog scrapbook & editorial paper journal (kertas krem hangat, sobekan kertas, bingkai film & polaroid, papan gabus Dinding Kenangan, dan pemutar piringan hitam).

## Dials
`Dial: ENERGY 2 / RHYTHM 3 / MOTION 3`
- **ENERGY 2 (Balanced):** Hangat dan mengundang lewat foto dokumenter asli, tipografi editorial ekspresif, serta ritme kertas dan ruang kosong yang lega.
- **RHYTHM 3 (Varied):** Pembuka splash ayat 1 Timotius 4:12 (sekali per sesi dengan tombol Lewati & Escape), diikuti komposisi berbeda di tiap section (hero foto penuh, kolase 2 kolom, program asimetris 1+2, linimasa kronologis, strip foto geser horizontal, bingkai reel 35mm, kutipan staggered, papan gabus interaktif, daftar FAQ ringkas, dan hitung mundur gelap).
- **MOTION 3 (Bold Choreography):** Opening loading choreography pada `SplashScreen` (ikon salib & daun tergambar via `pathLength` dan bar progres loading sesuai durasi nyata), scroll progress ribbon di header, spring-smoothed scroll-linked floating parallax pada foto polaroid asli & stempel pos melingkar di Hero, kolase AboutUs, WhatWeDo, HighlightReel, Testimonials, Connect, FAQ, dan Countdown; garis linimasa OurJourney yang tergambar mengikuti scroll; coretan garis bawah & panah tinta SVG; pendaratan kartu + snap fastener bertahap; not musik hanya saat audio aktif; akordeon FAQ mulus; dan tick angka countdown setiap detik. Seluruh gerak non-esensial berhenti saat `prefers-reduced-motion: reduce`, tanpa idle loop dekoratif (R-19).

## Palette (2 Core Neutrals + 1 Deliberate Accent)
- **Core Neutral Light:** `#FDFBF7` (Cream utama), `#F6F0E6` (Warm paper sekunder), `#FFFFFF` (Permukaan kartu cetak/polaroid).
- **Core Neutral Dark & Ink:** `#1C1917` (Teks judul utama), `#3D352E` (Teks isi utama), `#5C5044` (Teks sekunder AA >= 6.9:1), `#241C16` / `#140E0A` (Permukaan gelap film & countdown).
- **Core Warm Kraft (Board & Borders):** `#D9C9AE` (Papan gabus Dinding Kenangan), `#E5DAC9` (Garis pemisah halus), `#6B6055` (Batas komponen & ikon non-teks >= 3:1).
- **Single Deliberate Accent (Terracotta):**
  - `#A84B2E` untuk teks aksen, label tangan, dan tombol pada latar terang (WCAG AA: 5.48:1 di `#FDFBF7`, 4.99:1 di `#F6F0E6`, 5.66:1 di `#FFFFFF`).
  - `#D97757` khusus elemen dekoratif non-teks (washi tape, garis tipis, label piringan).
  - `#E89B7E` untuk teks aksen pada latar gelap `#140E0A` / `#241C16` (WCAG AA: 7.08:1 sampai 8.67:1).

## Typography
- **Heading (`Fraunces`):** Serif editorial bernuansa hangat dan manusiawi untuk judul utama dengan penekanan italic.
- **Body (`Plus Jakarta Sans`):** Sans-serif Indonesia yang bersih, mudah dipindai di mobile maupun desktop, tidak generik AI.
- **Quote & Scripture (`Lora`):** Serif bacaan untuk ayat Alkitab (1 Timotius 4:12) dan kutipan nyata jemaat.
- **Annotation (`Caveat`):** Tulisan tangan khusus tanggal, keterangan polaroid, dan catatan di Dinding Kenangan.

## Identity Motif & Purpose Decisions
- **Scrapbook paper craft & brand gradients (R-01):** Washi tape, sobekan kertas, bingkai foto, papan gabus, dan gradasi kertas krem-ke-perkamen (`#FDFBF7` -> `#F6F0E6` -> `#EFE5D6`, batas bawah terverifikasi AA >= 4.54:1 untuk aksen `#A84B2E`) serta scrim senja hangat (`#140E0A` -> `#22160F` + bias terakota arah diagonal) dipakai khusus untuk transisi antar-section dan pemisahan hierarki kartu putih. Tanpa gradasi biru-ungu, pelangi, neon, atau glow orb.
- **Glassmorphism cap:** Maksimal 1 elemen (header saat scroll memakai permukaan krem solid-transparan ringan `#FDFBF7/95`, tombol lightbox memakai latar gelap solid berkontras tinggi).
- **No decorative status dots, glow blobs, or dot-grid wallpaper.**
