// ==========================================
// js/video-codec.js (Client-to-Server Logic)
// ==========================================

// --- PROSES ENCODE (KOMPRESI & INJEKSI) ---
document.getElementById("vidProcessBtn").addEventListener("click", async () => {
    const fileInput = document.getElementById("vidFile");
    const msgInput = document.getElementById("vidStegoMsg");
    const statusMsg = document.getElementById("vidProcessMsg");

    if (!fileInput.files.length || !msgInput.value.trim()) {
        statusMsg.className = "msg error";
        statusMsg.textContent = "Mohon pilih video dan isi pesan rahasia.";
        return;
    }

    statusMsg.className = "msg note";
    statusMsg.textContent = "Server sedang mengompresi video... Mohon tunggu.";

    const formData = new FormData();
    formData.append("mediaFile", fileInput.files[0]);
    formData.append("message", msgInput.value);

    try {
        // Endpoint kompresi backend
        const response = await fetch("/api/video/encode", { 
            method: "POST", 
            body: formData 
        });

        if (!response.ok) throw new Error("Gagal diproses server.");

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        
        a.href = url;
        a.download = "stegano_compressed.mp4";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);

        statusMsg.className = "msg success";
        statusMsg.textContent = "Berhasil! Video terkompresi telah diunduh.";
    } catch (error) {
        statusMsg.className = "msg error";
        statusMsg.textContent = "Error: Pastikan server Node.js berjalan.";
        console.error(error);
    }
});

// --- PROSES DECODE (EKSTRAK PESAN EOF) ---
document.getElementById("vidDecodeBtn").addEventListener("click", async () => {
    const fileInput = document.getElementById("vidDecodeFile");
    const statusMsg = document.getElementById("vidDecodeMsg");

    if (!fileInput.files.length) {
        statusMsg.className = "msg error";
        statusMsg.textContent = "Pilih video tersandi terlebih dahulu.";
        return;
    }

    statusMsg.className = "msg note";
    statusMsg.textContent = "Membaca file...";

    const formData = new FormData();
    formData.append("mediaFile", fileInput.files[0]);

    try {
        // Endpoint ekstraksi backend
        const response = await fetch("/api/video/decode", { 
            method: "POST", 
            body: formData 
        });

        if (!response.ok) throw new Error("Gagal mengekstrak.");

        const data = await response.json();
        
        statusMsg.className = "msg success";
        // Menampilkan pesan yang berhasil diekstrak
        statusMsg.innerHTML = `<strong>Pesan Rahasia:</strong> <br/> ${data.secretMessage}`;
        
    } catch (error) {
        statusMsg.className = "msg error";
        statusMsg.textContent = "Pesan rahasia tidak ditemukan atau file rusak.";
        console.error(error);
    }
});