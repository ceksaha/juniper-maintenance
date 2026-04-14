-- ============================================
-- Juniper Maintenance - Production Database Setup
-- ============================================

-- 1. Create dedicated database user with strong password
-- IMPORTANT: Change 'YOUR_STRONG_PASSWORD_HERE' to a secure password
CREATE USER IF NOT EXISTS 'juniper_user'@'localhost' IDENTIFIED BY 'YOUR_STRONG_PASSWORD_HERE';

-- 2. Grant necessary privileges to the user
GRANT ALL PRIVILEGES ON juniper_maintenance.* TO 'juniper_user'@'localhost';

-- 3. Apply the privilege changes
FLUSH PRIVILEGES;

-- 4. Verify user creation
SELECT User, Host FROM mysql.user WHERE User = 'juniper_user';

-- ============================================
-- After running this script:
-- 1. Update your .env file with:
--    DATABASE_URL="mysql://juniper_user:YOUR_STRONG_PASSWORD_HERE@localhost:3306/juniper_maintenance"
-- 2. Test the connection
-- 3. Run: npx prisma generate --schema=src/prisma/schema.prisma
-- 4. Restart your application
-- ============================================
