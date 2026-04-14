import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../utils/db';
import { verifyToken, AuthenticatedRequest } from '../../../utils/auth';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (!id || Array.isArray(id)) {
    return res.status(400).json({ message: 'ID tidak valid' });
  }

  const commandId = Number(id);

  // Only engineers can manage commands
  if (req.user?.role !== 'engineer') {
    return res.status(403).json({ message: 'Hanya Engineer yang dapat mengelola command templates' });
  }

  if (req.method === 'PUT') {
    try {
      const { name, command, description, isActive } = req.body;
      
      const updated = await prisma.commandtemplate.update({
        where: { id: commandId },
        data: {
          name,
          command,
          description: description || null,
          isActive: isActive !== undefined ? isActive : true,
          updatedAt: new Date()
        }
      });
      
      res.status(200).json(updated);
    } catch (error: any) {
      console.error('Update Command Error:', error);
      res.status(500).json({ message: 'Gagal mengupdate command template: ' + error.message });
    }
  } else if (req.method === 'DELETE') {
    try {
      // Soft delete by setting isActive to false
      await prisma.commandtemplate.update({
        where: { id: commandId },
        data: { 
          isActive: false,
          updatedAt: new Date()
        }
      });
      
      res.status(200).json({ message: 'Command template dihapus' });
    } catch (error) {
      res.status(500).json({ message: 'Gagal menghapus command template' });
    }
  } else {
    res.status(405).json({ message: 'Metode tidak diizinkan' });
  }
}

export default verifyToken(handler);
