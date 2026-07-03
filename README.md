# CODEC LAB (Kompresi & Steganografi)

Website demo **kompresi/dekompresi** dan **steganografi** untuk **Image, Audio, dan Video**.

- **Image**: kompresi dimensi (lossy) + steganografi **LSB** pada file PNG.
- **Audio**: kompresi ukuran (lossy) via FFmpeg + steganografi **EOF injection**.
- **Video**: kompresi kualitas/bitrate (lossy) via FFmpeg + steganografi **EOF injection**.

> UI berada di folder `public/` (client-side). Backend Node.js hanya dipakai untuk proses kompresi/encode & ekstraksi pesan.

---

## Demo akses

Buka di browser: **http://localhost:3000**

---

## Cara Menjalankan (Local)

1. Install dependency:
   ```bash
   npm install
   ```

2. Pastikan file binary **FFmpeg** tersedia.
   - Project mengarahkan `fluent-ffmpeg` ke `./ffmpeg.exe`
   - Jika `ffmpeg.exe` tidak ada, proses audio/video akan gagal.

3. Jalankan server:
   ```bash
   npm start
   ```

   Lalu akses: `http://localhost:3000`

---

## API Backend

Base: `/api`

### 1) Video
- **Encode**: `POST /api/video/encode`
  - FormData:
    - `mediaFile` (file video)
    - `message` (string pesan rahasia)
  - Output: file `stegano_compressed.mp4`

- **Decode**: `POST /api/video/decode`
  - FormData:
    - `mediaFile` (file video tersandi)
  - Output JSON: `{ "secretMessage": "..." }`

### 2) Audio
- **Encode**: `POST /api/audio/encode`
  - FormData:
    - `mediaFile` (file audio)
    - `message` (string pesan rahasia)
  - Output: file `stegano_compressed.mp3`

- **Decode**: `POST /api/audio/decode`
  - FormData:
    - `mediaFile` (file audio tersandi)
  - Output JSON: `{ "secretMessage": "..." }`

### 3) Image
- **Encode**: `POST /api/image/encode`
  - FormData:
    - `mediaFile` (image asli)
    - `message` (string pesan rahasia)
  - Output: file `stegano_compressed.png`

- **Decode**: `POST /api/image/decode`
  - FormData:
    - `mediaFile` (image tersandi)
  - Output JSON: `{ "secretMessage": "..." }`

---

## Struktur Project

```
codec-lab/
├── app.js                     # entry server Express
├── package.json
├── public/
│   ├── index.html             # UI: tab Image / Audio / Video / Cara Kerja
│   ├── css/style.css
│   └── js/
│       ├── utils.js          # konfigurasi + algoritma inti client-side
│       ├── image-codec.js
│       ├── audio-codec.js
│       ├── video-codec.js
│       └── main.js
├── src/
│   ├── imageController.js / imageService.js
│   ├── audioController.js / audioService.js
│   └── videoController.js / videoService.js
└── uploads/                  # folder transit (untuk file sementara)
```

---

## Catatan Implementasi Penting

- **Delimiter pesan** (audio/video) didefinisikan di service terkait dan disisipkan di bagian akhir file:
  - `||--STEGANO_SECRET--||`
- **Image** menggunakan steganografi LSB pada buffer raw pixel sehingga output disimpan sebagai **PNG** agar LSB tidak berubah.
- Backend menyimpan file sementara di `uploads/` lalu menghapusnya setelah proses selesai.

---

## Keterbatasan

- Proses audio/video bergantung pada tersedianya **ffmpeg.exe**.
- Steganografi EOF injection umumnya cocok untuk file biner yang tidak mengalami proses re-encoding yang dapat menghilangkan delimiter.
- Perlu memastikan format input sesuai ekspektasi tiap modul (mis. image → PNG untuk hasil stego).

