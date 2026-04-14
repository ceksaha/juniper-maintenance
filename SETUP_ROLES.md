# Setup Sistem Role-Based Access

## 1. Update Database Schema

Jalankan SQL berikut di MySQL (XAMPP phpMyAdmin):

```sql
USE juniper_maintenance;

-- Add username and role columns to User table
ALTER TABLE User 
  ADD COLUMN username VARCHAR(191) NOT NULL DEFAULT '' AFTER email,
  ADD COLUMN role VARCHAR(191) NOT NULL DEFAULT 'engineer' AFTER password;

-- Add unique constraint on username
ALTER TABLE User ADD UNIQUE INDEX User_username_key (username);
```

## 2. Buat User Demo

### Opsi A: Via API (Recommended)

Buka browser dan akses:
- http://localhost:3000/api/auth/register

Atau gunakan Postman/curl:

```bash
# Buat Engineer User
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"engineer\",\"email\":\"engineer@juniper.local\",\"password\":\"engineer123\",\"role\":\"engineer\"}"

# Buat Manager User
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"manager\",\"email\":\"manager@juniper.local\",\"password\":\"manager123\",\"role\":\"manager\"}"
```

### Opsi B: Via SQL Langsung

```sql
-- Hapus user lama jika ada
DELETE FROM User;

-- Insert akan dilakukan via API register untuk hash password yang benar
```

## 3. Login ke Aplikasi

1. Buka http://localhost:3000
2. Akan redirect ke halaman login
3. Login dengan:
   - **Engineer**: username=`engineer`, password=`engineer123`
   - **Manager**: username=`manager`, password=`manager123`

## 4. Perbedaan Dashboard

### Engineer Dashboard (`/dashboard/engineer`)
- Form tambah perangkat
- Tombol "Ambil Log" untuk pull data
- Fokus pada operasional lapangan
- Tidak ada monitoring/reporting

### Manager Dashboard (`/dashboard/manager`)
- Progress Maintenance per lokasi
- Summary Dashboard (total online/offline)
- Generate Report (PDF & Excel)
- View semua perangkat (read-only)
- Fokus pada monitoring dan reporting

## 5. Testing

1. Login sebagai Engineer → Tambah perangkat → Ambil Log
2. Logout → Login sebagai Manager → Lihat progress dan generate report
3. Pastikan Engineer tidak bisa akses `/dashboard/manager`
4. Pastikan Manager tidak bisa akses `/dashboard/engineer`

## Troubleshooting

Jika ada error "User table doesn't have username column":
1. Buka XAMPP → phpMyAdmin
2. Pilih database `juniper_maintenance`
3. Pilih table `User`
4. Jalankan SQL di atas untuk alter table
