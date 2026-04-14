# 🔧 Troubleshooting: Device Masih Tipe SSH

## ❌ Masalah
Device di browser masih menampilkan tipe **SSH** padahal sudah diubah ke **Serial** di database.

## ✅ Solusi

### 1. **Hard Refresh Browser**
Kemungkinan browser masih cache component lama.

**Cara:**
- Tekan `Ctrl + Shift + R` (Windows/Linux)
- Atau `Cmd + Shift + R` (Mac)
- Atau buka DevTools (F12) → klik kanan tombol refresh → "Empty Cache and Hard Reload"

### 2. **Restart Dev Server**
Component baru mungkin belum ter-compile.

**Cara:**
```bash
# Stop server (Ctrl + C)
# Lalu start lagi:
npm run dev
```

### 3. **Clear Next.js Cache**
Next.js cache mungkin masih menyimpan component lama.

**Cara:**
```bash
# Stop dev server dulu (Ctrl + C)
# Hapus cache:
rm -rf .next
# Atau di Windows:
rmdir /s /q .next

# Start lagi:
npm run dev
```

### 4. **Verify Component Import**
Pastikan `engineer.tsx` sudah menggunakan `DeviceListProduction`.

**Check:**
```typescript
// File: src/pages/dashboard/engineer.tsx
// Harus ada baris ini:
import DeviceList from '../../components/DeviceListProduction';

// BUKAN ini:
// import DeviceList from '../../components/DeviceList';
```

### 5. **Check Browser Console**
Lihat apakah ada error di console.

**Cara:**
- Tekan `F12` untuk buka DevTools
- Pilih tab "Console"
- Lihat apakah ada error merah
- Screenshot error jika ada

### 6. **Verify Database**
Pastikan device di database sudah Serial.

**Cara:**
```bash
# Run script:
node list-devices.js

# Output harus menunjukkan:
# Type: Serial
# Port: COM3 (atau COM6, COM4, dll)
```

### 7. **Manual Update via UI**
Update device via form di browser.

**Cara:**
1. Login sebagai engineer
2. Klik "Edit" pada device yang ingin diubah
3. Ubah "Tipe Koneksi" dari "SSH" ke "Serial"
4. Ubah "Port/IP Address" dari "22" ke "COM3" (atau port yang sesuai)
5. Klik "Simpan"
6. Refresh halaman

---

## 🔍 Debug Checklist

Cek satu per satu:

- [ ] **Database sudah Serial?**
  ```bash
  node list-devices.js
  ```
  → Harus tampil `Type: Serial` dan `Port: COM3`

- [ ] **Component sudah benar?**
  ```bash
  # Check file engineer.tsx
  grep "DeviceListProduction" src/pages/dashboard/engineer.tsx
  ```
  → Harus ada output (tidak kosong)

- [ ] **Dev server running?**
  ```bash
  # Check terminal, harus ada:
  # "ready - started server on 0.0.0.0:3000"
  ```

- [ ] **Browser sudah refresh?**
  → Tekan `Ctrl + Shift + R`

- [ ] **Console ada error?**
  → Buka F12 → Console → Screenshot jika ada error

---

## 🎯 Quick Fix

**Langkah tercepat:**

```bash
# 1. Stop dev server (Ctrl + C di terminal)

# 2. Clear cache
rmdir /s /q .next

# 3. Verify component
type src\pages\dashboard\engineer.tsx | findstr "DeviceListProduction"

# 4. Start dev server
npm run dev

# 5. Di browser:
#    - Tekan Ctrl + Shift + R (hard refresh)
#    - Login lagi
#    - Check device list
```

---

## 📸 Screenshot untuk Debug

Jika masih bermasalah, ambil screenshot:

1. **Browser - Device List**
   - Screenshot tabel device
   - Tunjukkan kolom "Tipe Koneksi"

2. **Browser Console (F12)**
   - Screenshot tab Console
   - Tunjukkan error jika ada

3. **Terminal - Dev Server**
   - Screenshot output `npm run dev`
   - Tunjukkan error jika ada

4. **Database Output**
   - Screenshot output `node list-devices.js`
   - Tunjukkan device yang bermasalah

---

## 🆘 Jika Masih Bermasalah

Kemungkinan lain:

### A. Component Tidak Ter-import
```typescript
// Check di engineer.tsx, pastikan ada:
import DeviceList from '../../components/DeviceListProduction';

// Dan TIDAK ada:
// import DeviceList from '../../components/DeviceList';
```

### B. File Tidak Tersimpan
- Pastikan file `engineer.tsx` sudah di-save (Ctrl + S)
- Check timestamp file terakhir diubah

### C. Wrong User Role
- Pastikan login sebagai **engineer** (bukan administrator)
- Administrator mungkin lihat view yang berbeda

### D. Browser Cache Stuck
- Coba buka di **Incognito/Private mode**
- Atau coba browser lain (Chrome → Edge atau sebaliknya)

---

## ✅ Expected Result

Setelah fix, Anda harus lihat:

**Di Device List:**
- Kolom "Tipe Koneksi" menampilkan: **🔌 Serial (COM3)**
- Tombol aksi: **"🔌 Ambil Log (Serial)"** (bukan "🔒 Ambil Log (SSH)")

**Saat Klik "Ambil Log (Serial)":**
- Modal terbuka dengan judul "Serial Port Reader"
- Ada tombol "Connect Serial Port"
- Ada instruksi cara pakai

---

## 📞 Need Help?

Jika masih bermasalah setelah semua langkah di atas:

1. **Ambil screenshot** dari 4 hal di atas
2. **Copy error message** dari console (jika ada)
3. **Share** screenshot & error message

Saya akan bantu debug lebih lanjut! 🚀
