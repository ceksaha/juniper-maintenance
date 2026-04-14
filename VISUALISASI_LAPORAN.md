# Visualisasi Laporan Site - Juniper Maintenance

## Fitur Visualisasi yang Tersedia

Dari 13 command templates yang ada, **8-9 command (60-70%)** dapat divisualisasikan dengan grafik dan tampilan visual yang menarik.

## Command yang Dapat Divisualisasikan

### 1. 📊 **Alarm Chasis & Alarm System**
**Command:** `show chassis alarm`, `show system alarm`

**Visualisasi:**
- Bar chart horizontal menampilkan jumlah alarm berdasarkan severity (Critical, Major, Minor, Warning)
- Pie chart/donut chart untuk distribusi alarm
- Color coding: Merah (Critical), Orange (Major), Kuning (Minor), Biru (Warning)
- Total alarm counter dengan breakdown per kategori

---

### 2. 🌡️ **Environment Chasis**
**Command:** `show chassis environment`

**Visualisasi:**
- Temperature gauge untuk CPU dan Chassis temperature
- Progress bar untuk temperature dengan color coding:
  - Hijau: < 50°C (Normal)
  - Kuning: 50-60°C (Warning)
  - Merah: > 60°C (Critical)
- Status cards untuk Fan dan Power Supply dengan indicator OK/FAIL
- Grid layout untuk multiple environment components

---

### 3. 🔌 **Interface Terse**
**Command:** `show interface terse`

**Visualisasi:**
- Pie chart menampilkan persentase interface UP vs DOWN
- Progress bar untuk interface availability
- List interface dengan color-coded status badges:
  - Hijau: UP
  - Merah: DOWN
- Summary: "X / Y interfaces UP"

---

### 4. 💻 **Info Host (System Info)**
**Command:** `show version`

**Visualisasi:**
- Info cards dengan icons untuk:
  - Model device
  - Junos version
  - Uptime
  - Status (Online/Offline)
- Color-coded status indicator

---

### 5. 📝 **Log Messages**
**Command:** `show log messages`

**Visualisasi:**
- Bar chart horizontal untuk log count berdasarkan level (ERROR, WARNING, INFO, DEBUG)
- Total log counter
- Color coding per level:
  - Merah: ERROR
  - Kuning: WARNING
  - Biru: INFO
  - Abu-abu: DEBUG
- Percentage distribution

---

### 6. 🔧 **Hardware Chasis**
**Command:** `show chassis hardware`

**Visualisasi:**
- Component inventory cards
- Tree view untuk hardware hierarchy
- Status indicators untuk setiap component

---

### 7. 📦 **Firmware Chasis**
**Command:** `show chassis firmware`

**Visualisasi:**
- Version comparison table
- Timeline untuk firmware versions
- Update status indicators

---

### 8. ⚙️ **Konfigurasi**
**Command:** `show configuration`

**Visualisasi:**
- Syntax-highlighted config viewer
- Collapsible sections untuk config hierarchy
- Search and filter functionality

---

## Implementasi

### Komponen yang Dibuat

1. **SiteReportVisualization.tsx**
   - Komponen utama untuk menampilkan laporan site
   - Dropdown untuk memilih device/site
   - Menampilkan semua visualisasi dalam satu dashboard

### Fitur Dashboard Laporan Site

✅ **System Info Cards**
- Model, Version, Uptime, Status

✅ **Alarm Monitoring**
- Bar chart dengan severity levels
- Total alarm counter
- Color-coded indicators

✅ **Interface Status**
- Pie chart untuk UP/DOWN ratio
- Interface list dengan status badges
- Availability percentage

✅ **Environment Monitoring**
- Temperature gauges
- Fan & Power Supply status
- Component health cards

✅ **Log Analysis**
- Log count by severity level
- Bar chart visualization
- Total log counter

### Cara Menggunakan

1. Login sebagai **Engineer**
2. Klik tab **"📊 Laporan Site"**
3. Pilih device/site dari dropdown
4. Dashboard akan menampilkan visualisasi lengkap untuk device tersebut

### Data Source

Saat ini menggunakan **mock data** untuk demonstrasi. Untuk production:
- Integrasikan dengan API SSH untuk menjalankan command
- Parse output command untuk extract data
- Simpan hasil parsing ke database atau cache
- Update visualisasi dengan real-time data

### Teknologi yang Digunakan

- **React/Next.js** - Framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **SVG** - Custom charts (pie chart)
- **CSS Progress Bars** - Bar charts
- **Color Coding** - Visual indicators

---

## Command yang Sulit Divisualisasikan

❌ **Desktop Tool Running** - Text output
❌ **Routing** - Lebih cocok tabel daripada grafik
❌ **BGP** - Tabel BGP neighbors (bisa tabel interaktif)
❌ **Route** - Tabel routing (lebih cocok tabel)

Command-command ini lebih cocok ditampilkan dalam format tabel atau text viewer daripada grafik.

---

## Future Enhancements

1. **Real-time Data Integration**
   - Connect ke actual SSH commands
   - Parse command output
   - Auto-refresh data

2. **Historical Trends**
   - Line charts untuk temperature over time
   - Alarm trends
   - Interface uptime history

3. **Export Reports**
   - PDF export
   - Excel export
   - Scheduled reports

4. **Alerting**
   - Email notifications untuk critical alarms
   - Threshold-based alerts
   - Dashboard alerts

5. **Comparison View**
   - Compare multiple sites
   - Benchmark against standards
   - Trend analysis
