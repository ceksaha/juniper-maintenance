# 🚀 PANDUAN DEPLOYMENT - LANGKAH DEMI LANGKAH

## ⚠️ PENTING: BACKUP DULU!

### Langkah 1: Backup Production (via SSH)
```bash
# Buka PuTTY atau terminal SSH
# Connect ke: sijobtek@192.168.7.200
# Password: adm5wira

# Setelah login, jalankan:
cd ~
cp -r juniper-maintenance juniper-maintenance-backup-$(date +%Y%m%d)

# Verify backup
ls -la | grep juniper
```

---

## 📤 UPLOAD FILES KE SERVER

### Langkah 2: Buka WinSCP

1. **Buka aplikasi WinSCP**

2. **Klik "New Site"**

3. **Isi detail koneksi:**
   - File protocol: `SFTP`
   - Host name: `192.168.7.200`
   - Port number: `22`
   - User name: `sijobtek`
   - Password: `adm5wira`

4. **Klik "Login"**

### Langkah 3: Navigate ke Folder Aplikasi

**Di WinSCP:**
- **Kiri (Local):** `d:\juniper-maintenance`
- **Kanan (Server):** `/home/sijobtek/juniper-maintenance`

### Langkah 4: Upload File-File Berikut

**Copy file-file ini dari kiri ke kanan (drag & drop):**

✅ **1. PDF Export Fix:**
```
src/utils/pdfExport2.ts
```

✅ **2. Upload Photo:**
```
src/pages/api/users/upload-photo.ts
```

✅ **3. Serial Reader (5 files):**
```
src/components/SerialReader.tsx
src/components/DeviceListProduction.tsx
src/pages/dashboard/engineer.tsx
src/pages/api/logs.ts
```

✅ **4. Other Fixes:**
```
src/components/MaintenanceScheduler.tsx
src/pages/api/auth/login.ts
```

**Cara upload:**
- Pilih file di panel kiri (local)
- Drag ke panel kanan (server)
- Klik "Yes" atau "Yes to All" untuk overwrite

---

## 🔄 REBUILD & RESTART DI SERVER

### Langkah 5: SSH ke Server

```bash
# Buka PuTTY atau terminal
ssh sijobtek@192.168.7.200
# Password: adm5wira
```

### Langkah 6: Jalankan Deployment Script

**OPTION A - Otomatis (Recommended):**
```bash
cd ~/juniper-maintenance
chmod +x deploy-production.sh
./deploy-production.sh
```

**OPTION B - Manual:**
```bash
cd ~/juniper-maintenance

# Install dependencies
npm install --production

# Build production
npm run build

# Restart aplikasi
pm2 restart juniper-app

# Cek status
pm2 status
pm2 logs juniper-app --lines 20
```

---

## ✅ TESTING SETELAH DEPLOYMENT

### Langkah 7: Test Aplikasi

1. **Buka browser, akses aplikasi:**
   - `http://192.168.7.200:3000`
   - Atau domain yang sudah dikonfigurasi

2. **Test Login:**
   - Login sebagai Admin ✅
   - Login sebagai Engineer ✅

3. **Test PDF Export:**
   - Buat/buka report
   - Klik "Download PDF"
   - Cek apakah layout benar ✅
   - Cek apakah foto muncul ✅

4. **Test Upload Photo:**
   - Buka User Management
   - Upload foto user
   - Cek apakah foto tersimpan ✅

5. **Test Serial Reader (jika HTTPS sudah aktif):**
   - Login sebagai Engineer
   - Klik "Ambil Log (Serial)"
   - Cek apakah modal muncul ✅

6. **Test SSH Device:**
   - Klik "Ambil Log (SSH)"
   - Cek apakah masih berfungsi ✅

---

## 🚨 JIKA ADA MASALAH - ROLLBACK

### Langkah Rollback:

```bash
# SSH ke server
ssh sijobtek@192.168.7.200

# Stop aplikasi
pm2 stop juniper-app

# Restore backup
cd ~
rm -rf juniper-maintenance
cp -r juniper-maintenance-backup-YYYYMMDD juniper-maintenance

# Restart
cd juniper-maintenance
pm2 restart juniper-app
```

---

## 📝 CHECKLIST DEPLOYMENT

Centang setiap langkah yang sudah selesai:

- [ ] Backup production files
- [ ] Upload files via WinSCP (8 files)
- [ ] SSH to server
- [ ] Run deployment script / manual commands
- [ ] Check PM2 status (no errors)
- [ ] Test login Admin
- [ ] Test login Engineer
- [ ] Test PDF export
- [ ] Test photo upload
- [ ] Test serial reader
- [ ] Test SSH devices
- [ ] Monitor logs (no critical errors)

---

## 📞 TROUBLESHOOTING

### Aplikasi tidak bisa diakses:
```bash
pm2 status
pm2 logs juniper-app --lines 50
```

### Build error:
```bash
rm -rf .next node_modules
npm install
npm run build
```

### Port sudah dipakai:
```bash
netstat -tulpn | grep :3000
# Kill process jika perlu
```

---

## ✨ SELESAI!

Jika semua checklist ✅, deployment berhasil! 🎉

**Tanggal Deployment:** _______________

**Status:** [ ] Sukses | [ ] Gagal | [ ] Rollback

**Catatan:**
```
[Tulis catatan deployment di sini]
```
