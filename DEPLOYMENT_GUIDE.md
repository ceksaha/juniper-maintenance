# 🚀 Deployment Guide ke Production Server

## 📋 Server Information
- **IP Address:** 192.168.7.200
- **Username:** sijobtek
- **Method:** WinSCP (SFTP/SCP)
- **Application Path:** `/home/sijobtek/juniper-maintenance` (verify this!)

---

## 📦 Files yang Perlu Di-Update

### 1. PDF Export Fixes
- ✅ `src/utils/pdfExport2.ts`

### 2. Upload Photo Feature
- ✅ `src/pages/api/users/upload-photo.ts`
- ✅ `public/uploads/` (folder untuk photos)

### 3. Serial Reader Implementation
- ✅ `src/components/SerialReader.tsx`
- ✅ `src/components/DeviceListProduction.tsx`
- ✅ `src/pages/dashboard/engineer.tsx`
- ✅ `src/pages/api/logs.ts`

### 4. Other Fixes
- ✅ `src/components/MaintenanceScheduler.tsx`
- ✅ `src/pages/api/auth/login.ts`

### 5. Dependencies (if changed)
- ✅ `package.json`
- ✅ `package-lock.json`

---

## 🔧 Pre-Deployment Steps

### 1. Build Production (Local)
```bash
# Di local development
npm run build
```

### 2. Backup Production (IMPORTANT!)
```bash
# SSH ke server dulu
ssh sijobtek@192.168.7.200

# Backup aplikasi yang lama
cd ~
cp -r juniper-maintenance juniper-maintenance-backup-$(date +%Y%m%d-%H%M%S)

# Atau backup specific files
cd juniper-maintenance
tar -czf ../backup-$(date +%Y%m%d-%H%M%S).tar.gz .
```

---

## 📤 Deployment Steps (WinSCP)

### Method 1: Upload Specific Files (Recommended)

1. **Open WinSCP**
   - Host: `192.168.7.200`
   - Username: `sijobtek`
   - Password: `adm5wira`
   - Protocol: SFTP

2. **Navigate to Application Folder**
   - Remote: `/home/sijobtek/juniper-maintenance`
   - Local: `d:\juniper-maintenance`

3. **Upload Modified Files:**
   
   **PDF Export:**
   - Local: `src/utils/pdfExport2.ts`
   - Remote: `src/utils/pdfExport2.ts`
   
   **Upload Photo:**
   - Local: `src/pages/api/users/upload-photo.ts`
   - Remote: `src/pages/api/users/upload-photo.ts`
   
   **Serial Reader:**
   - Local: `src/components/SerialReader.tsx`
   - Remote: `src/components/SerialReader.tsx`
   
   - Local: `src/components/DeviceListProduction.tsx`
   - Remote: `src/components/DeviceListProduction.tsx`
   
   - Local: `src/pages/dashboard/engineer.tsx`
   - Remote: `src/pages/dashboard/engineer.tsx`
   
   - Local: `src/pages/api/logs.ts`
   - Remote: `src/pages/api/logs.ts`
   
   **Other Fixes:**
   - Local: `src/components/MaintenanceScheduler.tsx`
   - Remote: `src/components/MaintenanceScheduler.tsx`
   
   - Local: `src/pages/api/auth/login.ts`
   - Remote: `src/pages/api/auth/login.ts`

4. **Upload Build Output (if using production build):**
   - Local: `.next/` folder
   - Remote: `.next/` folder

### Method 2: Upload Entire Folder (Alternative)
- Drag & drop entire `src` folder
- Overwrite when prompted

---

## 🔄 Post-Deployment Steps

### 1. SSH ke Server
```bash
ssh sijobtek@192.168.7.200
```

### 2. Navigate to App Directory
```bash
cd ~/juniper-maintenance
```

### 3. Install Dependencies (if package.json changed)
```bash
npm install --production
```

### 4. Build Production (on server)
```bash
npm run build
```

### 5. Restart Application

**If using PM2:**
```bash
pm2 restart juniper-app
# or
pm2 restart all

# Check status
pm2 status
pm2 logs juniper-app --lines 50
```

**If using systemd:**
```bash
sudo systemctl restart juniper-app
sudo systemctl status juniper-app
```

**If using node directly:**
```bash
# Kill old process
pkill -f "node.*juniper"

# Start new process
npm start &
```

### 6. Verify Application Running
```bash
# Check if app is running
ps aux | grep node

# Check logs
pm2 logs juniper-app
# or
tail -f logs/app.log
```

---

## ✅ Testing After Deployment

### 1. Access Application
- Open browser: `http://192.168.7.200:3000` (or your configured port)
- Or: `https://yourdomain.com`

### 2. Test Login
- Login as Admin
- Login as Engineer

### 3. Test PDF Export
- Generate a report
- Click "Download PDF"
- Verify layout is correct
- Verify photos appear correctly

### 4. Test Upload Photo
- Go to User Management
- Upload a photo
- Verify photo saves and displays

### 5. Test Serial Reader (if HTTPS enabled)
- Login as Engineer
- Click "Ambil Log (Serial)" on a serial device
- Verify modal opens
- Test serial connection

### 6. Test SSH Devices
- Click "Ambil Log (SSH)" on SSH device
- Verify still works as before

---

## 🚨 Rollback Plan (If Issues Found)

### Quick Rollback:
```bash
# SSH ke server
ssh sijobtek@192.168.7.200

# Stop current app
pm2 stop juniper-app

# Restore backup
cd ~
rm -rf juniper-maintenance
cp -r juniper-maintenance-backup-YYYYMMDD-HHMMSS juniper-maintenance

# Restart
cd juniper-maintenance
pm2 restart juniper-app
```

---

## 📝 Deployment Checklist

- [ ] Backup production files
- [ ] Build local (`npm run build`)
- [ ] Upload files via WinSCP
- [ ] SSH to server
- [ ] Run `npm install` (if needed)
- [ ] Run `npm run build` on server
- [ ] Restart application (PM2/systemd)
- [ ] Test login (Admin & Engineer)
- [ ] Test PDF export
- [ ] Test photo upload
- [ ] Test serial reader (if HTTPS)
- [ ] Test SSH devices
- [ ] Monitor logs for errors
- [ ] Verify no errors in browser console

---

## 🔍 Troubleshooting

### App Won't Start
```bash
# Check logs
pm2 logs juniper-app --lines 100

# Check if port is in use
netstat -tulpn | grep :3000

# Kill process on port
lsof -ti:3000 | xargs kill -9
```

### Build Errors
```bash
# Clear cache
rm -rf .next
rm -rf node_modules
npm install
npm run build
```

### Database Issues
```bash
# Check database connection
npx prisma db push
npx prisma generate
```

---

## 📞 Support

If issues occur:
1. Check PM2 logs: `pm2 logs juniper-app`
2. Check browser console (F12)
3. Rollback if critical
4. Document the issue
5. Fix in development
6. Re-deploy

---

**Deployment Date:** _______________

**Deployed By:** _______________

**Status:** [ ] Success | [ ] Failed | [ ] Rolled Back

**Notes:**
```
[Add deployment notes here]
```
