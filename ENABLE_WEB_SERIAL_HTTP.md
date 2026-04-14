# Cara Mengaktifkan Web Serial API di HTTP (Non-HTTPS)

Secara default, browser (Chrome/Edge) memblokir akses Serial Port jika website tidak menggunakan HTTPS, kecuali di `localhost`.
Karena server production menggunakan IP (`http://192.168.7.200:3000`), Anda perlu melakukan setting berikut di browser **setiap laptop engineer**.

## Langkah-langkah (Hanya 1x Setting)

1.  **Buka Menu Flags**
    - Di Chrome: Ketik `chrome://flags` di address bar.
    - Di Edge: Ketik `edge://flags` di address bar.

2.  **Cari Setting Insecure Origins**
    - Di kotak pencarian (Search flags), ketik: `secure`
    - Cari opsi bernama: **"Insecure origins treated as secure"**

3.  **Masukkan Alamat Server**
    - Ubah dropdown di sebelah kanan dari `Disabled` menjadi **`Enabled`**.
    - Di kotak teks input yang muncul, ketik alamat server lengkap:
      ```
      http://192.168.7.200:3000
      ```
      *(Ganti IP jika nanti berubah)*

4.  **Restart Browser**
    - Klik tombol **Relaunch** yang muncul di pojok kanan bawah layar.

5.  **Selesai**
    - Buka kembali aplikasi Juniper Maintenance.
    - Fitur Serial Port sekarang sudah aktif dan bisa digunakan.

---
**Catatan:** Jika nanti aplikasi sudah dipasang sertifikat SSL (HTTPS), setting ini tidak diperlukan lagi.
