const sharp = require('sharp');
const fs = require('fs');

// Delimiter biner: 16 bit angka 0 sebagai penanda akhir pesan
const DELIMITER = '0000000000000000'; 

function textToBinary(text) {
    let binary = '';
    for (let i = 0; i < text.length; i++) {
        binary += text[i].charCodeAt(0).toString(2).padStart(8, '0');
    }
    return binary + DELIMITER;
}

function binaryToText(binary) {
    let text = '';
    for (let i = 0; i < binary.length; i += 8) {
        const byte = binary.slice(i, i + 8);
        text += String.fromCharCode(parseInt(byte, 2));
    }
    return text;
}

async function processAndEncodeImage(inputPath, secretMessage) {
    const outputPath = `${inputPath}_compressed.png`; // Wajib PNG agar LSB tidak rusak
    
    // 1. KOMPRESI DIMENSI & AMBIL RAW PIXEL
    const { data: rawPixels, info } = await sharp(inputPath)
        .resize({ width: 800 }) // Kompresi lossy via dimensi
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });

    // 2. STEGANOGRAFI LSB
    const binaryMessage = textToBinary(secretMessage);
    
    if (binaryMessage.length > rawPixels.length) {
        throw new Error('Pesan terlalu panjang untuk gambar ini.');
    }

    for (let i = 0; i < binaryMessage.length; i++) {
        const messageBit = parseInt(binaryMessage[i]);
        rawPixels[i] = (rawPixels[i] & 254) | messageBit; // Operasi bitwise LSB
    }

    // 3. SIMPAN KE FILE
    await sharp(rawPixels, {
        raw: {
            width: info.width,
            height: info.height,
            channels: info.channels
        }
    })
    .png()
    .toFile(outputPath);

    return outputPath;
}

async function decodeImage(inputPath) {
    const { data: rawPixels } = await sharp(inputPath)
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });

    let extractedBinary = '';
    
    // Ekstrak bit terakhir dari setiap byte piksel
    for (let i = 0; i < rawPixels.length; i++) {
        extractedBinary += (rawPixels[i] & 1).toString();
        
        // Cek apakah delimiter sudah ditemukan
        if (extractedBinary.endsWith(DELIMITER)) {
            // Hapus delimiter dan ubah ke teks
            const cleanBinary = extractedBinary.slice(0, -DELIMITER.length);
            return binaryToText(cleanBinary);
        }
    }
    
    throw new Error("Tidak ada pesan tersembunyi yang ditemukan.");
}

module.exports = { processAndEncodeImage, decodeImage };