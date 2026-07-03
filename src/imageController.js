const express = require('express');
const multer = require('multer');
const fs = require('fs');
const { processAndEncodeImage, decodeImage } = require('./imageService');

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.post('/encode', upload.single('mediaFile'), async (req, res) => {
    try {
        const file = req.file;
        const secretMessage = req.body.message;
        
        if (!file || !secretMessage) return res.status(400).json({ error: 'Data tidak lengkap.' });

        const outputPath = await processAndEncodeImage(file.path, secretMessage);
        
        res.download(outputPath, 'stegano_compressed.png', (err) => {
            if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
            if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Gagal memproses gambar.' });
    }
});

router.post('/decode', upload.single('mediaFile'), async (req, res) => {
    try {
        const file = req.file;
        if (!file) return res.status(400).json({ error: 'File wajib diunggah.' });

        const secretMessage = await decodeImage(file.path);
        
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
        
        res.json({ secretMessage });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Gagal mengekstrak pesan gambar.' });
    }
});

module.exports = router;