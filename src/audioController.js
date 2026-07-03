const express = require('express');
const multer = require('multer');
const fs = require('fs');
const { processAndEncodeAudio, decodeAudio } = require('./audioService');

const router = express.Router();
// Simpan file sementara di folder uploads/
const upload = multer({ dest: 'uploads/' });

// Endpoint Encode Audio
router.post('/encode', upload.single('mediaFile'), async (req, res) => {
    try {
        const file = req.file;
        const secretMessage = req.body.message;
        
        if (!file || !secretMessage) {
            return res.status(400).json({ error: 'File dan pesan wajib diisi.' });
        }

        const outputPath = await processAndEncodeAudio(file.path, secretMessage);
        
        res.download(outputPath, 'stegano_compressed.mp3', (err) => {
            // Garbage collection manual: bersihkan file temporary
            if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
            if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
        });
    } catch (error) {
        console.error("Audio Encode Error:", error);
        res.status(500).json({ error: 'Gagal memproses kompresi audio.' });
    }
});

// Endpoint Decode Audio
router.post('/decode', upload.single('mediaFile'), async (req, res) => {
    try {
        const file = req.file;
        if (!file) return res.status(400).json({ error: 'File audio wajib diunggah.' });

        const secretMessage = await decodeAudio(file.path);
        
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
        
        res.json({ secretMessage });
    } catch (error) {
        console.error("Audio Decode Error:", error);
        res.status(500).json({ error: 'Gagal mengekstrak pesan.' });
    }
});

module.exports = router;