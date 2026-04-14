# Seed Script untuk User Demo

Jalankan script ini untuk membuat user demo:

```sql
-- Buka MySQL dan jalankan:
USE juniper_maintenance;

-- Hapus user lama jika ada
DELETE FROM User;

-- Buat user engineer (password: engineer123)
INSERT INTO User (email, username, password, role, createdAt, updatedAt) 
VALUES (
  'engineer@juniper.local', 
  'engineer', 
  '$2a$10$YourHashedPasswordHere',  -- Akan diganti saat register
  'engineer',
  NOW(),
  NOW()
);

-- Buat user manager (password: manager123)
INSERT INTO User (email, username, password, role, createdAt, updatedAt) 
VALUES (
  'manager@juniper.local', 
  'manager', 
  '$2a$10$YourHashedPasswordHere',  -- Akan diganti saat register
  'manager',
  NOW(),
  NOW()
);
```

## Atau gunakan API Register:

```bash
# Register Engineer
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "engineer",
    "email": "engineer@juniper.local",
    "password": "engineer123",
    "role": "engineer"
  }'

# Register Manager
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "manager",
    "email": "manager@juniper.local",
    "password": "manager123",
    "role": "manager"
  }'
```
