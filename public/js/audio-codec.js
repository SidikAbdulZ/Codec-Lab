// ==========================================
// js/audio-codec.js (Client-to-Server Logic)
// ==========================================

// --- PROSES ENCODE (KOMPRESI & INJEKSI) ---
document.getElementById("audProcessBtn").addEventListener("click", async () => {
    const fileInput = document.getElementById("audFile");
    const msgInput = document.getElementById("audStegoMsg");
    const statusMsg = document.getElementById("audProcessMsg");

    if (!fileInput.files.length || !msgInput.value.trim()) {
        statusMsg.className = "msg error";
        statusMsg.textContent = "Mohon pilih file audio dan isi pesan rahasia.";
        return;
    }

    statusMsg.className = "msg note";
    statusMsg.textContent = "Server sedang mengompresi audio... Mohon tunggu.";

    const formData = new FormData();
    formData.append("mediaFile", fileInput.files[0]);
    formData.append("message", msgInput.value);

    try {
        // Menembak endpoint audio yang akan kita buat
        const response = await fetch("/api/audio/encode", { 
            method: "POST", 
            body: formData 
        });

        if (!response.ok) throw new Error("Gagal diproses server.");

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        
        a.href = url;
        a.download = "stegano_compressed.mp3";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);

        statusMsg.className = "msg success";
        statusMsg.textContent = "Berhasil! Audio terkompresi telah diunduh.";
    } catch (error) {
        statusMsg.className = "msg error";
        statusMsg.textContent = "Error: Pastikan server Node.js berjalan.";
        console.error(error);
    }
});

// --- PROSES DECODE (EKSTRAK PESAN) ---
document.getElementById("audDecodeBtn").addEventListener("click", async () => {
    const fileInput = document.getElementById("audDecodeFile");
    const statusMsg = document.getElementById("audDecodeMsg");

    if (!fileInput.files.length) {
        statusMsg.className = "msg error";
        statusMsg.textContent = "Pilih audio tersandi terlebih dahulu.";
        return;
    }

    statusMsg.className = "msg note";
    statusMsg.textContent = "Membaca file di server...";

    const formData = new FormData();
    formData.append("mediaFile", fileInput.files[0]);

    try {
        const response = await fetch("/api/audio/decode", { 
            method: "POST", 
            body: formData 
        });

        if (!response.ok) throw new Error("Gagal mengekstrak.");

        const data = await response.json();
        
        statusMsg.className = "msg success";
        statusMsg.innerHTML = `<strong>Pesan Rahasia:</strong> <br/> ${data.secretMessage}`;
        
    } catch (error) {
        statusMsg.className = "msg error";
        statusMsg.textContent = "Pesan rahasia tidak ditemukan atau file rusak.";
        console.error(error);
    }
});