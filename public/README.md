# CODEC LAB

Website demo sistem **kompresi/dekompresi** dan **steganografi** untuk Image, Audio, dan Video — untuk memenuhi poin kedua instruksi UAS Capstone Project. Seluruh proses berjalan di sisi client (browser), tidak ada server/backend.

## Cara menjalankan

Tidak perlu instalasi apa pun. Cukup buka `index.html` langsung di browser modern (Chrome/Edge/Firefox disarankan, karena memakai `MediaRecorder` dan `canvas.captureStream` untuk fitur perangkaian video).

> Tidak memakai ES Modules (`type="module"`) supaya bisa dibuka langsung dari file lokal (`file://`) tanpa perlu menjalankan local server.

## Struktur proyek

```
codec-lab/
├── index.html            # struktur halaman & elemen UI (semua tab)
├── css/
│   └── style.css         # seluruh styling
├── js/
│   ├── utils.js           # konfigurasi + ALGORITMA INTI (dipakai bersama)
│   │                       #   - quantizeImageData()  -> kuantisasi warna
│   │                       #   - rleEncode / rleDecode -> Run-Length Encoding
│   │                       #   - embedLSB / extractLSB -> steganografi LSB
│   │                       #   - textToBits / bitsToText
│   ├── image-codec.js      # logika tab Image (pakai algoritma dari utils.js)
│   ├── audio-codec.js      # logika tab Audio (parser WAV, delta+varint, LSB)
│   ├── video-codec.js      # logika tab Video (ekstraksi frame, kompresi per-
│   │                       #   frame, perangkaian ulang jadi .webm)
│   └── main.js             # navigasi tab + inisialisasi UI
└── README.md
```

Algoritma kompresi/steganografi gambar sengaja diletakkan di `utils.js` (bukan diduplikasi di `image-codec.js` dan `video-codec.js`), karena satu frame video pada dasarnya adalah gambar — ini membuat perilaku kompresi gambar dan video **konsisten** dan lebih mudah dijelaskan di laporan sebagai satu algoritma yang dipakai ulang.

## Ringkasan algoritma (untuk laporan)

### Image
1. **Kuantisasi warna** (lossy): tiap channel RGB dibulatkan ke sejumlah level sesuai bit yang dipilih (mis. 4 bit = 16 level per channel).
2. **Run-Length Encoding / RLE** (lossless terhadap data terkuantisasi): deretan byte yang berulang disimpan sebagai pasangan `(nilai, jumlah_pengulangan)`.
3. **Steganografi LSB**: bit terakhir channel merah tiap piksel diganti dengan bit pesan. 32 bit pertama menyimpan panjang pesan.

### Audio
1. **Delta encoding**: tiap sampel PCM16 disimpan sebagai selisih terhadap sampel sebelumnya.
2. **Zig-zag + Varint**: selisih diubah jadi non-negatif lalu dikodekan dengan panjang byte variabel (selisih kecil → 1 byte). Proses ini lossless.
3. **Steganografi LSB**: bit terakhir tiap sampel PCM16 diganti bit pesan. File WAV dibaca **langsung dari byte mentahnya** (parser RIFF/WAVE manual di `audio-codec.js`), bukan lewat `AudioContext.decodeAudioData`, supaya bit yang disisipkan tidak pernah berubah saat diekstrak kembali.

### Video
Video didekomposisi menjadi beberapa frame (default 6, lihat `CODEC_CONFIG.VIDEO_FRAME_COUNT` di `utils.js`), lalu tiap frame diproses dengan algoritma Image di atas. Frame terkompresi dapat:
- Diunduh satu per satu sebagai `.png`, atau
- Dirangkai ulang menjadi `compressed_video.webm` dengan merekam canvas (`canvas.captureStream()` + `MediaRecorder`) yang menampilkan tiap frame terkompresi secara berurutan.

## Perbaikan dari versi sebelumnya (single-file)

| Masalah | Penyebab | Perbaikan |
|---|---|---|
| Gambar hasil kompresi tampak "mengecil" | Resolusi diproses di-*hardcode* ke lebar 320px berapa pun ukuran aslinya | Resolusi sekarang diskalakan proporsional dengan batas jauh lebih besar (`CODEC_CONFIG.MAX_IMAGE_DIM = 1400`px pada sisi terpanjang), diterapkan sama persis ke canvas original/hasil/stego |
| Video hasil kompresi tidak ada & tidak bisa diunduh | Sebelumnya hanya menampilkan thumbnail, tidak ada aksi unduh sama sekali | Ditambahkan (1) tombol unduh per-frame terkompresi (`.png`), dan (2) tombol "Rangkai & unduh video" yang menghasilkan file `.webm` nyata dari frame-frame terkompresi |
| Pesan stego pada audio tidak terbaca saat ekstraksi | Proses embed & extract sama-sama lewat `AudioContext.decodeAudioData()`, yang mengonversi ke Float32 dengan skala tidak simetris (÷32768 saat decode, ×32767 saat encode balik) — menyebabkan pembulatan ±1 yang menghapus bit LSB yang disisipkan | File WAV kini diparse langsung dari byte PCM16 mentahnya (tanpa konversi float sama sekali) baik saat menyisipkan maupun mengekstrak pesan, sehingga round-trip dijamin bit-exact selama filenya WAV PCM16 |

## Keterbatasan yang jujur perlu disebutkan di laporan

- Steganografi audio yang **dijamin** terbaca kembali hanya berlaku untuk file **WAV PCM 16-bit**. Format lain (MP3/OGG) tetap bisa diunggah untuk demo kompresi, tapi ditandai "approksimasi" karena harus melalui dekode ulang oleh Web Audio API.
- Perangkaian video (`.webm`) memerlukan dukungan `MediaRecorder` + `canvas.captureStream` (didukung baik oleh Chrome/Edge/Firefox versi modern; dukungan Safari lebih terbatas).
- Algoritma yang dipakai (RLE, delta+varint) dipilih karena mudah dijelaskan dan diimplementasikan untuk keperluan demo/laporan. Untuk analisis kompresi yang lebih mendalam, algoritma ini bisa diganti dengan Huffman coding atau pendekatan berbasis DCT seperti JPEG asli — struktur modular proyek ini (satu fungsi = satu algoritma di `utils.js`) dirancang supaya penggantian ini mudah dilakukan tanpa menyentuh kode UI.
