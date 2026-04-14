import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../utils/db';
import { verifyToken, AuthenticatedRequest } from '../../../utils/auth';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (!id || Array.isArray(id)) {
      return res.status(400).json({ message: 'ID tidak valid' });
  }

  const deviceId = Number(id);

  if (req.method === 'GET') {
      try {
          const where: any = { id: deviceId };
          if (req.user?.role === 'engineer') {
              where.userId = req.user.userId;
          }

          const device = await prisma.device.findFirst({
              where
          });
          if (!device) return res.status(404).json({ message: 'Perangkat tidak ditemukan' });
          res.status(200).json(device);
      } catch (error) {
          res.status(500).json({ message: 'Gagal mengambil perangkat' });
      }
  } else if (req.method === 'PUT') {
    if (req.user?.role !== 'engineer') {
        return res.status(403).json({ message: 'Hanya Engineer yang dapat mengedit perangkat' });
    }
    try {
      const { name, ipAddress, username, password, port, type, status, location, connectionType } = req.body;
      
      // Check ownership
      const existingDevice = await prisma.device.findFirst({
        where: { id: deviceId, userId: req.user.userId }
      });

      if (!existingDevice) {
        return res.status(404).json({ message: 'Perangkat tidak ditemukan atau Anda tidak memiliki akses' });
      }

      const updateData: any = {};
      if (name) updateData.name = name;
      if (ipAddress) updateData.ipAddress = ipAddress;
      if (username) updateData.username = username;
      if (password) updateData.password = password;
      if (port) updateData.port = String(port);
      if (connectionType) updateData.connectionType = connectionType;
      if (type) updateData.type = type;
      if (status) updateData.status = status;
      if (location) updateData.location = location;

      const device = await prisma.device.update({
        where: { id: deviceId },
        data: updateData
      });
      res.status(200).json(device);
    } catch (error: any) {
      console.error('Update Device Error:', error);
      res.status(500).json({ message: 'Gagal mengupdate perangkat: ' + error.message });
    }
  } else if (req.method === 'DELETE') {
    if (req.user?.role !== 'engineer' && req.user?.role !== 'manager') {
        return res.status(403).json({ message: 'Hanya Engineer dan Manager yang dapat menghapus perangkat' });
    }
    try {
      // First check if device exists and check ownership for engineers
      const where: any = { id: deviceId };
      if (req.user?.role === 'engineer') {
          where.userId = req.user.userId;
      }

      const device = await prisma.device.findFirst({
        where
      });
      
      if (!device) {
        return res.status(404).json({ message: 'Perangkat tidak ditemukan atau Anda tidak memiliki akses' });
      }
      
      // Delete related logs first
      await prisma.log.deleteMany({
        where: { deviceId: deviceId }
      });
      
      // Then delete the device
      await prisma.device.delete({
        where: { id: deviceId }
      });
      
      res.status(200).json({ message: 'Perangkat berhasil dihapus' });
    } catch (error: any) {
      console.error('Delete Device Error:', error);
      res.status(500).json({ message: 'Gagal menghapus perangkat: ' + error.message });
    }
  } else {
    res.status(405).json({ message: 'Metode tidak diizinkan' });
  }
}

export default verifyToken(handler);
