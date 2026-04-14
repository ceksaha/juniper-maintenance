# 🚀 Langkah Deployment ke Production Server
## (Database Sudah Dipindahkan)

---

## ✅ Status Saat Ini:
- [x] Database sudah di-export dari local
- [x] Database sudah di-import ke server production
- [ ] Aplikasi belum di-deploy ke server production

---

## 📋 LANGKAH DEPLOYMENT

### **STEP 1: Persiapan File di Local** (5 menit)

#### 1.1 Update File .env untuk Production

Buat file `.env.production` dengan konfigurasi server production:

```env
# Database Configuration (sesuaikan dengan server production)
DATABASE_URL="mysql://root@localhost:3306/juniper_maintenance"

# JWT Secret (gunakan yang sama)
JWT_SECRET="bfe0a0d1497f211484bb0e7209bc7b69e3dafc1868b513fc4b3fb02477975d93c5e1493b8219846505ad41d23d64d3dcfcd7c5f19058d43ce06bd399279c8bc5"

# Environment
NODE_ENV="production"
```

**CATATAN:** 
- Sesuaikan `DATABASE_URL` dengan credentials MySQL di server production
- Jika MySQL production punya password, gunakan format: `mysql://username:password@localhost:3306/juniper_maintenance`

#### 1.2 Build Aplikasi

```powershell
# Di folder d:\juniper-maintenance
npm run build
```

**Hasil:** Folder `.next` akan dibuat berisi aplikasi yang sudah di-compile.

---

### **STEP 2: Upload File ke Server Production** (10 menit)

#### 2.1 File/Folder yang HARUS di-upload:

```
✅ UPLOAD INI:
├── .next/                    (hasil build)
├── node_modules/             (atau install ulang di server)
├── public/                   (termasuk uploads/)
├── src/
│   ├── pages/
│   ├── components/
│   ├── utils/
│   └── prisma/
├── package.json
├── package-lock.json
├── next.config.js
├── tsconfig.json
└── .env                      (copy dari .env.production)

❌ JANGAN UPLOAD:
├── .git/
├── node_modules/ (jika mau install ulang di server)
└── .env.local
```

#### 2.2 Cara Upload

**Opsi A: Via FTP/SFTP** (FileZilla, WinSCP)
1. Connect ke server production
2. Upload semua file ke folder web (misal: `/var/www/juniper-maintenance` atau `C:\xampp\htdocs\juniper-maintenance`)

**Opsi B: Via ZIP**
1. Compress folder (exclude node_modules jika besar)
2. Upload ZIP ke server
3. Extract di server

---

### **STEP 3: Setup di Server Production** (15 menit)

#### 3.1 Install Dependencies

**Di server production, buka terminal/command prompt:**

```bash
# Masuk ke folder aplikasi
cd /path/to/juniper-maintenance

# Install dependencies
npm install --production

# Generate Prisma Client
npx prisma generate --schema=src/prisma/schema.prisma
```

#### 3.2 Setup File .env

```bash
# Copy .env.production menjadi .env
cp .env.production .env

# ATAU edit manual
nano .env  # Linux
notepad .env  # Windows
```

**Isi .env di server production:**
```env
DATABASE_URL="mysql://root@localhost:3306/juniper_maintenance"
JWT_SECRET="bfe0a0d1497f211484bb0e7209bc7b69e3dafc1868b513fc4b3fb02477975d93c5e1493b8219846505ad41d23d64d3dcfcd7c5f19058d43ce06bd399279c8bc5"
NODE_ENV="production"
```

#### 3.3 Test Database Connection

```bash
# Test apakah Prisma bisa connect ke database
npx prisma db push --schema=src/prisma/schema.prisma
```

**Jika berhasil:** "The database is already in sync with the Prisma schema."

---

### **STEP 4: Jalankan Aplikasi** (5 menit)

#### Opsi A: Jalankan dengan PM2 (Linux - Recommended)

```bash
# Install PM2 (jika belum ada)
npm install -g pm2

# Start aplikasi
pm2 start npm --name "juniper-maintenance" -- start

# Auto-start on server reboot
pm2 save
pm2 startup
```

#### Opsi B: Jalankan dengan npm (Windows/Testing)

```bash
# Start aplikasi
npm start
```

**Aplikasi akan berjalan di:** `http://localhost:3000`

---

### **STEP 5: Setup Web Server (Nginx/Apache)** (10 menit)

#### Opsi A: Nginx (Linux)

**1. Buat konfigurasi Nginx:**

```bash
sudo nano /etc/nginx/sites-available/juniper-maintenance
```

**2. Isi dengan:**

```nginx
server {
    listen 80;
    server_name your-domain.com;  # Ganti dengan domain/IP Anda

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

**3. Enable dan restart:**

```bash
sudo ln -s /etc/nginx/sites-available/juniper-maintenance /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### Opsi B: Apache (XAMPP/Windows)

**1. Edit httpd.conf atau buat virtual host**

**2. Tambahkan:**

```apache
<VirtualHost *:80>
    ServerName your-domain.com
    
    ProxyPreserveHost On
    ProxyPass / http://localhost:3000/
    ProxyPassReverse / http://localhost:3000/
</VirtualHost>
```

**3. Enable mod_proxy:**

```bash
# Linux
sudo a2enmod proxy proxy_http
sudo systemctl restart apache2

# Windows (XAMPP)
# Edit httpd.conf, uncomment:
# LoadModule proxy_module modules/mod_proxy.so
# LoadModule proxy_http_module modules/mod_proxy_http.so
```

---

### **STEP 6: Verifikasi Deployment** (5 menit)

#### Checklist Testing:

```
✅ Buka browser: http://your-domain.com atau http://server-ip
✅ Halaman login muncul
✅ Login dengan: admin / admin123
✅ Dashboard muncul
✅ Cek Manajemen User - user yang lama muncul
✅ Test tambah device
✅ Test upload foto
✅ Test generate report
```

---

## 🔧 Troubleshooting

### Error: "Cannot connect to database"

**Solusi:**
```bash
# Cek MySQL running
sudo systemctl status mysql  # Linux
# Atau cek di XAMPP Control Panel

# Test koneksi manual
mysql -u root -p juniper_maintenance

# Cek DATABASE_URL di .env
cat .env
```

### Error: "Port 3000 already in use"

**Solusi:**
```bash
# Cari process yang pakai port 3000
lsof -i :3000  # Linux
netstat -ano | findstr :3000  # Windows

# Kill process atau ganti port di package.json
```

### Error: "Module not found"

**Solusi:**
```bash
# Install ulang dependencies
rm -rf node_modules
npm install

# Generate Prisma client
npx prisma generate --schema=src/prisma/schema.prisma
```

### Aplikasi crash setelah beberapa saat

**Solusi:**
```bash
# Gunakan PM2 untuk auto-restart
pm2 start npm --name "juniper-maintenance" -- start
pm2 logs juniper-maintenance  # Lihat error log
```

---

## 📊 Monitoring

### Cek Status Aplikasi

```bash
# Dengan PM2
pm2 status
pm2 logs juniper-maintenance
pm2 monit

# Tanpa PM2
# Cek di browser atau curl
curl http://localhost:3000
```

### Cek Resource Usage

```bash
# Linux
htop
df -h  # Disk space
free -h  # Memory

# Windows
# Task Manager
```

---

## 🔄 Update Aplikasi di Production

Jika ada update code di kemudian hari:

```bash
# 1. Stop aplikasi
pm2 stop juniper-maintenance

# 2. Backup database
mysqldump -u root -p juniper_maintenance > backup_$(date +%Y%m%d).sql

# 3. Upload file baru (overwrite yang lama)

# 4. Install dependencies baru (jika ada)
npm install

# 5. Build ulang
npm run build

# 6. Generate Prisma client
npx prisma generate --schema=src/prisma/schema.prisma

# 7. Restart aplikasi
pm2 restart juniper-maintenance
```

---

## 📝 Catatan Penting

1. **Backup Database Rutin**
   - Setup cron job untuk backup otomatis
   - Simpan backup di lokasi terpisah

2. **Security**
   - Ganti password MySQL default
   - Setup firewall
   - Gunakan HTTPS (SSL certificate)

3. **Performance**
   - Monitor memory usage
   - Setup log rotation
   - Optimize database queries

---

## ✅ Checklist Deployment

- [ ] Database sudah di-import ke production
- [ ] File aplikasi sudah di-upload
- [ ] Dependencies sudah di-install
- [ ] .env sudah dikonfigurasi dengan benar
- [ ] Prisma client sudah di-generate
- [ ] Aplikasi bisa dijalankan (npm start)
- [ ] Web server (Nginx/Apache) sudah dikonfigurasi
- [ ] Aplikasi bisa diakses via browser
- [ ] Login berhasil
- [ ] Semua fitur berfungsi normal
- [ ] PM2 sudah setup (untuk auto-restart)
- [ ] Backup strategy sudah disetup

---

**Selamat! Aplikasi Anda sudah production-ready! 🎉**

Jika ada masalah, cek section Troubleshooting atau lihat log error.
