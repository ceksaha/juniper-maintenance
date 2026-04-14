-- ============================================
-- Juniper Maintenance - Production Database Setup
-- READY TO USE - Password sudah di-generate
-- ============================================

-- 1. Create dedicated database user with strong password
CREATE USER IF NOT EXISTS 'juniper_user'@'localhost' IDENTIFIED BY 'pTLQBHRNfRAR8Ep57cL/yA==';

-- 2. Grant necessary privileges to the user
GRANT ALL PRIVILEGES ON juniper_maintenance.* TO 'juniper_user'@'localhost';

-- 3. Apply the privilege changes
FLUSH PRIVILEGES;

-- 4. Verify user creation
SELECT User, Host FROM mysql.user WHERE User = 'juniper_user';

-- ============================================
-- CREDENTIALS (SAVE THIS!):
-- Username: juniper_user
-- Password: pTLQBHRNfRAR8Ep57cL/yA==
-- Database: juniper_maintenance
-- ============================================
