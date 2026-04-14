-- Run this SQL in your MySQL database to update User table

USE juniper_maintenance;

-- Add username column if not exists
ALTER TABLE User ADD COLUMN IF NOT EXISTS username VARCHAR(191) NOT NULL DEFAULT '';

-- Add role column if not exists  
ALTER TABLE User ADD COLUMN IF NOT EXISTS role VARCHAR(191) NOT NULL DEFAULT 'engineer';

-- Add unique index on username
ALTER TABLE User ADD UNIQUE INDEX IF NOT EXISTS User_username_key (username);

-- Update existing users (if any) to have unique usernames
UPDATE User SET username = CONCAT('user_', id) WHERE username = '';
