# Panduan Troubleshooting Koneksi SSH

Jika Anda mengalami error saat mengambil log via SSH (misal: "Connection timed out", "Network unreachable"), ikuti checklist berikut.

## 1. Konsep Dasar
Koneksi SSH dilakukan oleh **Server Aplikasi** ke **Perangkat Juniper**.
- Jika aplikasi berjalan di Laptop Anda (`localhost`), maka **Laptop Anda** yang harus bisa menghubungi IP Juniper.
- Jika aplikasi berjalan di Server Pusat, maka **Server Pusat** yang harus bisa menghubungi IP Juniper.

## 2. Checklist Wajib (Saat di Site)

### A. Cek Fisik & IP Address
Jika Anda menghubungkan kabel LAN dari Laptop langsung ke Port Management/Ethernet Juniper:
1.  **Satu Segmen Jaringan:**
    - Pastikan IP Laptop berada di subnet yang sama dengan IP Juniper.
    - **Contoh Benar:**
        - Juniper: `192.168.1.1` (Subnet 255.255.255.0)
        - Laptop: `192.168.1.5` (Subnet 255.255.255.0)
    - **Contoh Salah:**
        - Juniper: `192.168.1.1`
        - Laptop: `169.254.x.x` (IP Otomatis Windows jika gagal DHCP)
        - Laptop: `10.0.0.5` (Beda segmen)

2.  **Setting IP Static di Laptop:**
    - Buka **Control Panel > Network and Sharing Center > Change adapter settings**.
    - Klik kanan Ethernet Adapter > Properties.
    - Pilih **Internet Protocol Version 4 (TCP/IPv4)**.
    - Set IP manual yang satu segmen dengan Juniper.

### B. Tes Koneksi (Ping)
Sebelum mencoba di aplikasi, tes dulu via Command Prompt (CMD):
1.  Buka CMD.
2.  Ketik: `ping <IP_JUNIPER>` (contoh: `ping 192.168.1.1`).
3.  **Hasil:**
    - ✅ **Reply from...**: Koneksi bagus. Lanjut ke langkah C.
    - ❌ **Request timed out**: Tidak ada koneksi. Cek kabel atau IP Address lagi.
    - ❌ **Destination host unreachable**: IP Laptop salah segmen.

### C. Tes Port SSH (Port 22)
Kadang Ping bisa, tapi SSH diblokir.
1.  Buka CMD / PowerShell.
2.  Ketik: `telnet <IP_JUNIPER> 22` (jika telnet aktif) ATAU coba connect pakai PuTTY.
3.  Jika muncul pesan error "Connection refused", berarti fitur SSH di Juniper belum aktif.

### D. Konfigurasi di Juniper
Pastikan service SSH sudah dinyalakan di Juniper:
```junos
configure
set system services ssh
set system services ssh root-login allow  (Opsional, jika login pakai root)
commit
```

## 3. Pesan Error Umum

| Pesan Error | Penyebab | Solusi |
| :--- | :--- | :--- |
| `ETIMEDOUT` / `Connection timed out` | Laptop tidak bisa menjangkau IP Juniper. | Cek kabel LAN, Cek IP Address Laptop (harus satu segmen), Cek Ping. |
| `ECONNREFUSED` | IP bisa dijangkau, tapi Port 22 tertutup. | Cek konfigurasi Juniper (`set system services ssh`). |
| `Authentication failed` | Username/Password salah. | Cek kembali username & password di menu Edit Device. |
| `Handshake failed` | Versi SSH tidak cocok (jarang terjadi). | Update firmware Juniper atau cek setting SSH legacy. |

## 4. Kesimpulan
**YA**, IP Address Laptop Engineer **HARUS SATU SEGMEN** dengan Unit Juniper jika koneksi dilakukan secara langsung (Direct Connect) atau melalui Switch L2 tanpa routing.
