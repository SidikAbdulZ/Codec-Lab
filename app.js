const express = require('express');
const path = require('path');
const videoRoutes = require('./src/videoController');
const audioRoutes = require('./src/audioController');
const imageRoutes = require('./src/imageController');

const app = express();
const PORT = 3000;

// Middleware untuk membaca JSON dan menyajikan frontend statis
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Daftarkan routing API untuk pemrosesan video
app.use('/api/video', videoRoutes);
app.use('/api/audio', audioRoutes);
app.use('/api/image', imageRoutes);

app.listen(PORT, () => {
    console.log(`Server Sistem Multimedia berjalan di http://localhost:${PORT}`);
    console.log(`Buka browser dan akses URL tersebut untuk melihat antarmuka web.`);
});