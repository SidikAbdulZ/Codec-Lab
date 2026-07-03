const ffmpeg = require('fluent-ffmpeg');
const fs = require('fs');
const path = require('path');

// Mengarahkan engine ke ffmpeg.exe di root folder
const ffmpegPath = path.resolve(__dirname, '../ffmpeg.exe');
ffmpeg.setFfmpegPath(ffmpegPath);

// Penanda batas pesan agar mudah diekstrak nanti
const DELIMITER = "||--STEGANO_SECRET--||"; 

function processAndEncodeVideo(inputPath, secretMessage) {
    return new Promise((resolve, reject) => {
        const outputPath = `${inputPath}_compressed.mp4`;

        // 1. KOMPRESI: Menurunkan kualitas/bitrate video
        ffmpeg(inputPath)
            .outputOptions([
                '-preset veryfast', // Mempercepat waktu kompresi di server
                '-crf 28'           // Parameter kompresi (semakin tinggi = ukuran semakin kecil)
            ])
            .on('end', () => {
                try {
                    // 2. STEGANOGRAFI (EOF Injection)
                    // Menambahkan teks tepat di bagian akhir byte file video
                    const payload = `\n${DELIMITER}${secretMessage}${DELIMITER}`;
                    fs.appendFileSync(outputPath, payload);
                    resolve(outputPath);
                } catch (err) {
                    reject(err);
                }
            })
            .on('error', (err) => reject(err))
            .save(outputPath);
    });
}

function decodeVideo(inputPath) {
    return new Promise((resolve, reject) => {
        try {
            // Membaca file video dan mengubahnya ke string untuk mencari delimiter EOF
            const fileBuffer = fs.readFileSync(inputPath);
            const fileString = fileBuffer.toString('utf8');
            
            // Memecah string berdasarkan penanda rahasia
            const parts = fileString.split(DELIMITER);
            
            if (parts.length > 1) {
                // Pesan akan berada di antara delimiter terakhir
                const message = parts[parts.length - 2];
                resolve(message);
            } else {
                reject(new Error("Tidak ada pesan rahasia yang ditemukan pada video ini."));
            }
        } catch (err) {
            reject(err);
        }
    });
}

module.exports = { processAndEncodeVideo, decodeVideo };