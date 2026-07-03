// ==========================================
// js/image-codec.js (Client-to-Server Logic)
// ==========================================

// --- PROSES ENCODE (KOMPRESI & INJEKSI LSB) ---
document.getElementById("imgProcessBtn").addEventListener("click", async () => {
    const fileInput = document.getElementById("imgFile");
    const msgInput = document.getElementById("imgStegoMsg");
    const statusMsg = document.getElementById("imgProcessMsg");

    if (!fileInput.files.length || !msgInput.value.trim()) {
        statusMsg.className = "msg error";
        statusMsg.textContent = "Mohon pilih gambar dan isi pesan rahasia.";
        return;
    }

    statusMsg.className = "msg note";
    statusMsg.textContent = "Server sedang memproses kompresi & LSB... Mohon tunggu.";

    const formData = new FormData();
    formData.append("mediaFile", fileInput.files[0]);
    formData.append("message", msgInput.value);

    try {
        const response = await fetch("/api/image/encode", { 
            method: "POST", 
            body: formData 
        });

        if (!response.ok) throw new Error("Gagal diproses server.");

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        
        a.href = url;
        a.download = "stegano_compressed_image.png";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);

        statusMsg.className = "msg success";
        statusMsg.textContent = "Berhasil! Gambar hasil LSB & kompresi telah diunduh.";
    } catch (error) {
        statusMsg.className = "msg error";
        statusMsg.textContent = "Error: Pastikan server Node.js berjalan.";
        console.error(error);
    }
});

// --- PROSES DECODE (EKSTRAK PESAN LSB) ---
document.getElementById("imgDecodeBtn").addEventListener("click", async () => {
    const fileInput = document.getElementById("imgDecodeFile");
    const statusMsg = document.getElementById("imgDecodeMsg");

    if (!fileInput.files.length) {
        statusMsg.className = "msg error";
        statusMsg.textContent = "Pilih gambar tersandi (.png) terlebih dahulu.";
        return;
    }

    statusMsg.className = "msg note";
    statusMsg.textContent = "Membaca pixel bitwise di server...";

    const formData = new FormData();
    formData.append("mediaFile", fileInput.files[0]);

    try {
        const response = await fetch("/api/image/decode", { 
            method: "POST", 
            body: formData 
        });

        if (!response.ok) throw new Error("Gagal mengekstrak.");

        const data = await response.json();
        
        statusMsg.className = "msg success";
        statusMsg.innerHTML = `<strong>Pesan Rahasia:</strong> <br/> ${data.secretMessage}`;
        
    } catch (error) {
        statusMsg.className = "msg error";
        statusMsg.textContent = "Pesan rahasia tidak ditemukan atau gambar rusak.";
        console.error(error);
    }
});