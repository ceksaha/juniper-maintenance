import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../utils/db';
const bcrypt = require('bcryptjs');

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    try {
      const { username, email, password, role } = req.body;

      if (!username || !email || !password) {
        return res.status(400).json({ message: 'Semua field harus diisi' });
      }

      // Check if user exists
      const existingUser = await prisma.user.findFirst({
        where: {
          OR: [
            { username },
            { email }
          ]
        }
      });

      if (existingUser) {
        return res.status(400).json({ message: 'Username atau email sudah digunakan' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const user = await prisma.user.create({
        data: {
          username,
          email,
          password: hashedPassword,
          role: role || 'engineer',
          updatedAt: new Date()
        }
      });

      res.status(201).json({
        message: 'User berhasil dibuat',
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role
        }
      });
    } catch (error: any) {
      console.error('Register Error:', error);
      res.status(500).json({ message: 'Gagal membuat user: ' + error.message });
    }
  } else {
    res.status(405).json({ message: 'Metode tidak diizinkan' });
  }
}
