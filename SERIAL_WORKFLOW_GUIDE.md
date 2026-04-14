# Panduan Pengambilan Log Serial (Interactive Mode)

Fitur pengambilan log serial kini menggunakan **Interactive Mode** yang lebih stabil dan aman. Mode ini memungkinkan engineer untuk melihat output terminal secara langsung dan melakukan login manual sebelum script otomatis berjalan.

## Langkah-langkah Penggunaan

1.  **Buka Dashboard Engineer**
    - Pastikan device target memiliki Tipe Koneksi **Serial** dan Port yang benar (misal: `COM6`).

2.  **Klik Tombol "Ambil Log (Serial)"**
    - Akan muncul jendela popup "Serial Port Reader".

3.  **Hubungkan ke Device**
    - Klik tombol biru **"🔗 Connect Serial Port"**.
    - Pilih Port COM yang sesuai di browser popup.
    - Klik **Connect**.

4.  **Login Manual (PENTING)**
    - Lihat layar terminal hitam.
    - Jika muncul prompt `login:`, ketik username di **kotak input putih** di bagian bawah, lalu tekan **Enter** (atau klik Send).
    - Jika muncul `Password:`, ketik password, lalu tekan **Enter**.
    - Pastikan login berhasil hingga muncul prompt CLI (contoh: `root@switch>` atau `%`).

5.  **Jalankan Script Otomatis**
    - Setelah berhasil login, lihat ke bagian atas jendela.
    - Klik tombol hijau **"📥 Mulai Ambil Log"**.
    - **JANGAN** mengetik apa-apa lagi. Biarkan script bekerja otomatis.
    - Script akan menjalankan command:
        - `set cli screen-length 0`
        - `show version`
        - `show chassis alarms`
        - `show interfaces terse`
        - `show chassis environment`
        - `show log messages`

6.  **Selesai**
    - Tunggu hingga muncul notifikasi **"Data berhasil disimpan!"**.
    - Klik tombol **Disconnect** atau tutup jendela.
    - Refresh halaman atau klik "Kembali" untuk melihat Laporan PDF yang sudah terisi.

## Troubleshooting

- **Layar Terminal Kosong:**
    - Cek kabel console (pastikan tercolok dengan baik).
    - Cek apakah Port COM benar di Device Manager.
    - Coba cabut-colok kabel USB Serial.

- **Tidak Bisa Ketik Password:**
    - Password di terminal Linux/Unix memang **tidak terlihat** saat diketik. Ketik saja lalu tekan Enter.

- **Tombol "Mulai Ambil Log" Tidak Bisa Diklik:**
    - Tombol ini hanya aktif jika status **Connected**.
    - Jika sedang "Reading...", tombol akan disable. Tunggu proses selesai.
