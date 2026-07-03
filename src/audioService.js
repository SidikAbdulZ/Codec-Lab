const ffmpeg = require('fluent-ffmpeg');
const fs = require('fs');
const path = require('path');

// Mengarahkan engine ke ffmpeg.exe di root folder (sama seperti video)
const ffmpegPath = path.resolve(__dirname, '../ffmpeg.exe');
ffmpeg.setFfmpegPath(ffmpegPath);

// Penanda batas pesan (menggunakan identifier yang konsisten)
const DELIMITER = "||--STEGANO_SECRET--||"; 

function processAndEncodeAudio(inputPath, secretMessage) {
    return new Promise((resolve, reject) => {
        const outputPath = `${inputPath}_compressed.mp3`;

        // 1. KOMPRESI: Menurunkan bitrate audio ke 64kbps
        ffmpeg(inputPath)
            .audioBitrate('64k') // Parameter kompresi lossy untuk mengecilkan ukuran
            .on('end', () => {
                try {
                    // 2. STEGANOGRAFI (EOF Injection)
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

function decodeAudio(inputPath) {
    return new Promise((resolve, reject) => {
        try {
            // Membaca raw buffer dari file audio MP3
            const fileBuffer = fs.readFileSync(inputPath);
            const fileString = fileBuffer.toString('utf8');
            
            const parts = fileString.split(DELIMITER);
            
            if (parts.length > 1) {
                // Ekstrak pesan di antara delimiter
                const message = parts[parts.length - 2];
                resolve(message);
            } else {
                reject(new Error("Tidak ada pesan rahasia yang ditemukan pada audio ini."));
            }
        } catch (err) {
            reject(err);
        }
    });
}

module.exports = { processAndEncodeAudio, decodeAudio };