import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../utils/db';
import { verifyToken, AuthenticatedRequest } from '../../utils/auth';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    try {
      let where = {};
      // If user is engineer, only show their devices
      if (req.user?.role === 'engineer') {
        where = { userId: req.user.userId };
      }

      const devices = await prisma.device.findMany({
        where,
        orderBy: { createdAt: 'desc' }
      });
      res.status(200).json(devices);
    } catch (error) {
      res.status(500).json({ message: 'Gagal mengambil data perangkat' });
    }
  } else if (req.method === 'POST') {
    // Only engineer and manager can create devices
    if (req.user?.role !== 'engineer' && req.user?.role !== 'manager') {
        return res.status(403).json({ message: 'Forbidden' });
    }

    try {
      const { name, ipAddress, username, password, port, type, status, location, connectionType } = req.body;
      const device = await prisma.device.create({
        data: {
          name,
          ipAddress: ipAddress || '127.0.0.1', // Default if empty (for Serial)
          username,
          password,
          port: String(port), // Ensure string
          connectionType: connectionType || 'SSH',
          type,
          status,
          location,
          serialNumber: req.body.serialNumber, // Add serialNumber
          userId: req.user?.userId, // Assign current user as owner
          updatedAt: new Date()
        }
      });
      res.status(201).json(device);
    } catch (error: any) {
      console.error('Create Device Error:', error);
      res.status(500).json({ message: 'Gagal membuat perangkat: ' + error.message });
    }
  } else {
    res.status(405).json({ message: 'Metode tidak diizinkan' });
  }
}

export default verifyToken(handler);