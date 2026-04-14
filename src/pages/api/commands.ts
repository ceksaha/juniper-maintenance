import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../utils/db';
import { verifyToken, AuthenticatedRequest } from '../../utils/auth';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  // Only engineers can manage commands
  if (req.user?.role !== 'engineer') {
    return res.status(403).json({ message: 'Hanya Engineer yang dapat mengelola command templates' });
  }

  if (req.method === 'GET') {
    try {
      const commands = await prisma.commandtemplate.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' }
      });
      res.status(200).json(commands);
    } catch (error) {
      res.status(500).json({ message: 'Gagal mengambil command templates' });
    }
  } else if (req.method === 'POST') {
    try {
      const { name, command, description } = req.body;
      
      const newCommand = await prisma.commandtemplate.create({
        data: {
          name,
          command,
          description: description || null,
          updatedAt: new Date()
        }
      });
      
      res.status(201).json(newCommand);
    } catch (error: any) {
      console.error('Create Command Error:', error);
      res.status(500).json({ message: 'Gagal membuat command template: ' + error.message });
    }
  } else {
    res.status(405).json({ message: 'Metode tidak diizinkan' });
  }
}

export default verifyToken(handler);
