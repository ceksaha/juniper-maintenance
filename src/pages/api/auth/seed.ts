import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../utils/db';
const bcrypt = require('bcryptjs');

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    try {
      const createdUsers = [];

      // Create Engineer user if not exists
      const existingEngineer = await prisma.user.findUnique({
        where: { username: 'engineer' }
      });

      if (!existingEngineer) {
        const engineerPassword = await bcrypt.hash('engineer123', 10);
        const engineer = await prisma.user.create({
          data: {
            username: 'engineer',
            email: 'engineer@juniper.local',
            password: engineerPassword,
            role: 'engineer',
            updatedAt: new Date()
          }
        });
        createdUsers.push({ username: engineer.username, role: engineer.role });
      }

      // Create Administrator user if not exists
      const existingAdmin = await prisma.user.findUnique({
        where: { username: 'admin' }
      });

      if (!existingAdmin) {
        const adminPassword = await bcrypt.hash('admin123', 10);
        const admin = await prisma.user.create({
          data: {
            username: 'admin',
            email: 'admin@juniper.local',
            password: adminPassword,
            role: 'administrator',
            updatedAt: new Date()
          }
        });
        createdUsers.push({ username: admin.username, role: admin.role });
      }

      res.status(200).json({
        message: createdUsers.length > 0 
          ? 'Demo users created successfully' 
          : 'Demo users already exist',
        users: createdUsers
      });
    } catch (error: any) {
      console.error('Seed Error:', error);
      res.status(500).json({ 
        message: 'Failed to create demo users',
        error: error.message 
      });
    }
  } else {
    res.status(405).json({ message: 'Method not allowed' });
  }
}
