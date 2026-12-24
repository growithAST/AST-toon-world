# Panduan Room 1 (baca ini dulu sebelum kerja)

Ditulis 23 Des 2026 (ditambah 24 Des: pelajaran dari "Bedul Balapan"), merangkum cara kerja dan selera user di session "room 1", supaya session baru hasilnya sama.
Kalau panduan ini beda dengan `SKILL.md`, ikuti panduan ini. Kalau user minta lain di chat, ikuti user.

## 1. Cara ngobrol
- Bahasa Indonesia santai (gue/lo), jawaban singkat.
- Kasih update pendek tiap mau jalanin sesuatu yang agak lama.
- Ada yang nggak jelas (kata di audio, siapa yang ngomong, logo): tanya dulu, sebut detiknya. Sudah jelas semua: langsung render (storyboard dibuat, dicek sendiri, disetujui sendiri, lalu render).
- Video jadi: langsung kirim. Sesudah itu langsung bikin 3 thumbnail TikTok.

## 2. Gaya video
- 9:16, 1080×1920, 30 fps, HD. **Tanpa blur sama sekali** (dof 0 di semua key kamera).
- Objek dan karakter detail dan bertekstur, garis tegas.
- Warna kulit muka, tangan, dan kaki tiap orang **harus sama**.
- Anatomi wajar: kaki dan lengan nggak boleh kelihatan patah atau nyilang aneh.
- Video podcast: orang dan setup studio dibikin semirip klip aslinya, ditambah adegan animasi dari ceritanya, efek animasi, dan SFX.
- Suara = audio klip kiriman user. Nggak pakai suara AI atau gambar AI. Semua gratis dan lokal.
- Subtitle 1–3 kata, huruf kecil, **persis** yang diucapkan; kata kasar disensor (a***ng).
- Tanpa SFX ketawa (ketawa asli di rekaman dibiarkan).
- Buang: QR code, watermark akun/editor lain yang nempel di klip sumber, overlay donasi, judul/subtitle bawaan editor, watermark "SC: YT Podkesmas".
- Teks bikinan sendiri di set pakai **"yapper studio"** (bukan "gas terus", bukan "setia rahayu").
- Tulis **"finish"**, bukan "finis" (subtitle dan tulisan di set).
- **Cerita harus masuk akal di tempatnya.** Balapan harus keliling satu putaran sirkuit (start, tikungan, lurusan, jembatan, tikungan pasir, finish), jangan di garis start terus.
- **Tangan harus benar-benar memegang bendanya.** Gitar listrik: act `gitaris` (kiri di neck, kanan metik senar). Bendera: act `kibarb` (kepalan di samping kepala, tiang di dalam kepalan). Cek dari dekat sebelum render.
- Logo/merek/tokoh asli hanya kalau user minta. Jangan pakai nama asli sebagai label di layar.
- Tulisan tercetak jangan pernah di-mirror. Nggak ada anak kecil dalam konteks pernikahan.

## 3. Thumbnail TikTok
- 3 konsep, gaya poster film komedi Hollywood: cinematic, elegan, kelihatan mahal, tetap lucu.
- Tulisan cuma yang penting, besar, dan kebaca di HP.
- Aman TikTok (kanvas 1080×1920): teks dan muka di y 240–1500; hindari x>960 pada y 900–1600; ±22% bawah ketutup UI; grid profil memotong y 240–1680.
- Cara bikin: render "plate" karakter/latar dari engine, lalu susun HTML/CSS/SVG → PNG pakai Playwright. Contoh: `scripts/thumbs_contoh/`.

## 4. Sesudah kirim hasil
Ingatkan: download (server sementara); kredit suara (nama file audio kiriman user) dan sumber podcast aslinya; nyalakan upload HD di TikTok.

## 5. Aturan file dan privasi
- Jangan hapus versi lama; nomor versi selalu naik; backup sebelum mengubah file.
- Email pribadi user **jangan pernah** dikirim ke layanan luar atau ditulis di file/commit.

## 6. Teknis (pelajaran dari room 1)
- Set di shell yang sama sebelum `treel.py`:
  `export TOON_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`
  (kalau nomor folder beda, cek `ls /opt/pw-browsers`).
- Mesin 4 core / 16 GB: render 3 worker, kira-kira 1,1 detik per frame.
- **Memori:** set berat (kits/balapan) makan 3–4,7 GB per renderer, jadi maksimal 3 renderer. Kalau lebih, gambar diam-diam jadi putih lalu hitam tanpa pesan error. Cek tiap potongan (`scripts/check/cek_rusak.py FILE START`), dan jalankan still/tes di samping render lewat `scripts/jaga.py` (berhenti sendiri kalau memori mepet).
- Render penuh: `scripts/render_par.py 3 PROJECT` (12 potongan, disambung, ditambah suara + musik). Contoh antrean potongan kecil: `scripts/render_potongan_contoh.sh`.
- Sambung potongan revisi tanpa encode ulang: `scripts/sambung_p.py LAMA.mp4 START FOLDER_POTONGAN KELUARAN.mp4` (tiap gambar dibandingkan dengan sumbernya). Jam potongan beda-beda bikin durasi salah: `scripts/seragam.py`.
- Still cepat: `engine/stills_par.mjs` (frame pilihan) dan `engine/draf.mjs` (tiap N frame). Rancang kamera drone/kejar-kejaran dulu di peta 2D: `scripts/peta/cam.py`.
- 4K asli: `--scale=2`, sekitar 11–12 detik per frame per renderer (film 84 detik ±2,5–3,5 jam dengan 3 renderer). Kirim HD dulu, 4K hanya kalau user minta.
- Perbaikan sebagian: `scripts/patch_par.py PROJECT OUTDIR a-b,...` lalu `scripts/splice.py PROJECT PATCHDIR OUT.mp4 --verify`.
  Potongan mulai/berakhir di keyframe chunk lama; hard-link chunk lama ke folder hash yang baru.
- Jangan render still 3D atau ekspor poster saat worker video jalan (kehabisan memori).
- Shot pertama tiap beat harus mulai di frame kamera pindah (`span(beat)[0]*30`), bukan `Math.round(t*30)`.
- Aksi guling: `roll` 0,76–1,36 supaya kepala nggak tenggelam. Papan tulisan kasih lebar lebih ±20%. Panah: cek ujungnya kena benda yang dimaksud.
- Cek hasil sebelum kirim: `scripts/check/` (`chunk_sheet.py` frame tiap 0,5 dtk, `runtun.py` frame berurutan di pergantian adegan, `kedip.py` glitch 1 frame, `tiga.py`, `besar.py`, `kembar.py`, `check_av.py` sinkron suara). Loudness sekitar −14 LUFS.
- Sebagian script di `check/` dan `thumbs_contoh/` masih berisi path proyek lama; sesuaikan dulu.
- Katalog karakter: `library/characters/CHARACTERS.md`. Katalog set: `library/environments/ENVIRONMENTS.md`.

## 7. Siapkan session baru
1. Pasang repo ini (branch `claude/room1-animasi`), lalu `ln -sfn <folder repo> ~/.claude/skills/ast-toon-world`.
2. `python3 ~/.claude/skills/ast-toon-world/scripts/treel.py setup`; kalau paket engine belum ada, `setup --install` (±600 MB).
3. Transkripsi di room 1 pakai faster-whisper (model diunduh dari huggingface.co; host ini sudah diizinkan di environment user).

## 8. Ada kerjaan room lain (belum digabung)
Branch `claude/ustadz-majelis` di GitHub berisi kerjaan session lain (majelis, nongkrong, sofapod, laga, bertamu, dll).
Kalau digabung, hati-hati: nama karakter `bedulsma gbA gbB gbC gbD topi ustA wasit` dipakai dua-duanya, dan `kits/sekolah`, `kits/kampung`,
`charparts.ts`, `rig.tsx`, `camera.ts`, `look.ts`, `Video.tsx`, `stills.mjs`, serta dua file library sama-sama diubah.
`main` juga punya fitur cover TikTok (9 Des) yang belum ada di branch room 1.
