const express = require('express');
const multer = require('multer');
const fs = require('fs');
const { processAndEncodeVideo, decodeVideo } = require('./videoService');

const router = express.Router();
// Konfigurasi Multer untuk menyimpan video masuk ke folder sementara
const upload = multer({ dest: 'uploads/' });

// Endpoint 1: Menerima video asli -> Kompres & Injeksi -> Kirim balik .mp4
router.post('/encode', upload.single('mediaFile'), async (req, res) => {
    try {
        const file = req.file;
        const secretMessage = req.body.message;
        
        if (!file || !secretMessage) {
            return res.status(400).json({ error: 'File dan pesan wajib diisi.' });
        }

        // Panggil logika FFmpeg
        const outputPath = await processAndEncodeVideo(file.path, secretMessage);
        
        // Kirim kembali video yang sudah diproses ke client
        res.download(outputPath, 'stegano_compressed.mp4', (err) => {
            // Bersihkan file sementara dari hardisk server agar tidak menumpuk
            if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
            if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Gagal memproses kompresi video.' });
    }
});

// Endpoint 2: Menerima video terenkripsi -> Ekstrak pesan -> Kirim teks
router.post('/decode', upload.single('mediaFile'), async (req, res) => {
    try {
        const file = req.file;
        if (!file) return res.status(400).json({ error: 'File video wajib diunggah.' });

        // Panggil logika pembacaan EOF
        const secretMessage = await decodeVideo(file.path);
        
        // Bersihkan file
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
        
        // Kirim pesan rahasia dalam format JSON
        res.json({ secretMessage });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Gagal mengekstrak pesan.' });
    }
});

module.exports = router;