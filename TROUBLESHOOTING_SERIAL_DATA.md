# 🔧 Troubleshooting: Serial Port Tidak Baca Data

## ❌ Masalah yang Ditemukan

### 1. **Device Type Kembali ke SSH**
- Device di-edit via UI → type berubah kembali ke SSH
- **Solusi:** Jangan edit device via UI, gunakan script atau Web Serial API langsung

### 2. **Log Tersimpan Tapi Kosong**
- Log content hanya 246 characters (seharusnya ribuan)
- Hanya ada header command, tidak ada output
- Report menampilkan N/A untuk semua field

### 3. **Root Cause**
Serial port **tidak menerima response** dari device karena:
- ❌ Device tidak terhubung dengan benar
- ❌ Baud rate tidak cocok
- ❌ Login prompt tidak ter-handle
- ❌ Timeout terlalu cepat
- ❌ Port yang salah (COM6 vs COM3)

---

## ✅ Solusi Step-by-Step

### **Step 1: Pastikan Device Type Serial**

```bash
# Run script:
node fix-tjpriok-device.js

# Output harus:
# ✅ Device updated successfully!
# Type: Serial
# Port: COM6
```

### **Step 2: Cek Port Serial yang Benar**

**Di Windows:**
1. Buka **Device Manager** (Win + X → Device Manager)
2. Expand **Ports (COM & LPT)**
3. Lihat port mana yang terhubung ke device
4. Catat nomor COM (misal: COM3, COM6, COM8)

**Update port jika salah:**
```javascript
// Edit fix-tjpriok-device.js
port: 'COM6', // Ganti dengan port yang benar
```

### **Step 3: Test Koneksi Serial Manual**

**Gunakan PuTTY atau Terminal:**
1. Download PuTTY: https://www.putty.org/
2. Buka PuTTY
3. Pilih **Serial**
4. Set:
   - **Serial line:** COM6 (atau port yang benar)
   - **Speed:** 9600
5. Klik **Open**
6. Tekan **Enter** beberapa kali
7. Lihat apakah ada response dari device

**Expected:**
```
login: <ketik username>
Password: <ketik password>
user@switch> <prompt muncul>
```

**Jika tidak ada response:**
- ❌ Kabel serial tidak terhubung
- ❌ Device tidak menyala
- ❌ Port salah
- ❌ Baud rate salah

### **Step 4: Fix SerialReader Component**

Masalah di `SerialReader.tsx`:
1. **Timeout terlalu cepat** (3-5 detik)
2. **Tidak handle login prompt** dengan baik
3. **Tidak wait cukup lama** untuk response

**Mari kita fix:**

---

## 🔧 Fix SerialReader Component

### Problem di Code:

```typescript
// Current code - MASALAH:
await sleep(2000); // Terlalu cepat!
const cmdOutput = await readWithTimeout(5000); // Timeout terlalu cepat!
```

### Solution:

```typescript
// Fixed code:
await sleep(5000); // Tunggu lebih lama
const cmdOutput = await readWithTimeout(15000); // Timeout lebih lama
```

---

## 📝 Checklist Debugging Serial

Cek satu per satu:

### Hardware:
- [ ] Kabel serial terhubung ke laptop
- [ ] Kabel serial terhubung ke device
- [ ] Device menyala (power on)
- [ ] LED di serial adapter menyala (jika ada)

### Software:
- [ ] Driver serial port terinstall
- [ ] Port terdeteksi di Device Manager
- [ ] Port number benar (COM3, COM6, dll)
- [ ] Browser Chrome/Edge terbaru

### Connection:
- [ ] Test dengan PuTTY berhasil
- [ ] Login prompt muncul di PuTTY
- [ ] Bisa login manual di PuTTY
- [ ] Command `show version` berhasil di PuTTY

### Web Serial API:
- [ ] Browser minta permission
- [ ] Port list muncul
- [ ] Bisa connect ke port
- [ ] Progress indicator jalan
- [ ] Tidak ada error di console

---

## 🎯 Quick Test

### Test 1: Manual Serial Test (PuTTY)
```
1. Buka PuTTY
2. Serial → COM6 → Speed 9600
3. Open
4. Tekan Enter
5. Login manual
6. Ketik: show version
7. Lihat output
```

**Expected:** Output penuh dari `show version`

**Jika gagal:** Hardware/connection problem

### Test 2: Web Serial API Test
```
1. Buka browser
2. Login engineer
3. Klik "Ambil Log (Serial)"
4. Connect Serial Port
5. Pilih COM6
6. Klik "Ambil Log"
7. Tunggu 2-3 menit
8. Lihat output di console
```

**Expected:** Output muncul di console (warna hijau)

**Jika gagal:** Check browser console untuk error

---

## 🔍 Debug Output

### Check Log Content:
```bash
node check-logs.js
```

**Good Output (>5000 chars):**
```
Content Length: 15234 characters
First 500 chars:
Hostname: switch-name
Model: EX2300-24P
...
```

**Bad Output (<500 chars):**
```
Content Length: 246 characters
First 500 chars:
--- COMMAND: show version ---

--- COMMAND: show chassis alarms ---
```

---

## ⚙️ Advanced Troubleshooting

### 1. Increase Timeouts

Edit `SerialReader.tsx`:

```typescript
// Line ~217: Increase initial wait
await sleep(5000); // Was: 2000

// Line ~220: Increase read timeout
let initialData = await readWithTimeout(10000); // Was: 3000

// Line ~233: Increase CLI wait
await sleep(5000); // Was: 2000

// Line ~241: Increase command wait
await sleep(5000); // Was: 3000

// Line ~243: Increase output read
const cmdOutput = await readWithTimeout(15000); // Was: 5000
```

### 2. Add Debug Logging

```typescript
// Add after each command:
console.log(`[DEBUG] Command sent: ${cmd}`);
console.log(`[DEBUG] Output received: ${cmdOutput.substring(0, 100)}`);
```

### 3. Handle Login Prompt

```typescript
// Check for login prompt
if (initialData.toLowerCase().includes('login:')) {
  console.log('[DEBUG] Login prompt detected');
  await writeCommand('admin'); // Your username
  await sleep(2000);
  
  const passwordPrompt = await readWithTimeout(3000);
  if (passwordPrompt.toLowerCase().includes('password:')) {
    console.log('[DEBUG] Password prompt detected');
    await writeCommand('your-password'); // Your password
    await sleep(3000);
  }
}
```

---

## 📊 Comparison: SSH vs Serial

| Aspect | SSH (Works ✅) | Serial (Not Working ❌) |
|--------|---------------|------------------------|
| **Connection** | Network (IP) | Physical (COM port) |
| **Handled By** | Server | Browser (Web Serial API) |
| **Response Time** | Fast (< 1s) | Slow (need wait) |
| **Login** | Auto | Manual/Need handle |
| **Data Size** | Full (>10KB) | Empty (246 bytes) |
| **Report** | Complete | N/A (no data) |

---

## 🎯 Action Plan

### Immediate:
1. ✅ Fix device type ke Serial (DONE)
2. ⏳ Test dengan PuTTY dulu
3. ⏳ Verify port number benar
4. ⏳ Increase timeouts di SerialReader
5. ⏳ Test lagi dengan Web Serial API

### If PuTTY Works:
→ Problem di Web Serial API code (timeout/login)
→ Fix SerialReader.tsx

### If PuTTY Fails:
→ Problem di hardware/connection
→ Check kabel, port, device

---

## 📞 Next Steps

**Silakan test dengan PuTTY dulu:**

1. Download PuTTY
2. Connect ke COM6 (atau port yang benar)
3. Baud rate: 9600
4. Test login manual
5. Test command `show version`
6. Screenshot output
7. Share hasil test

**Jika PuTTY berhasil**, saya akan fix SerialReader component untuk handle login dan increase timeout.

**Jika PuTTY gagal**, kita perlu check hardware/connection dulu.

---

**Mari kita test dengan PuTTY dulu untuk isolate problem! 🔍**
