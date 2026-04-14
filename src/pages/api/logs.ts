import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../utils/db';
import { verifyToken, AuthenticatedRequest } from '../../utils/auth';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    try {
      const { deviceId } = req.query;
      
      const whereClause = deviceId ? { deviceId: Number(deviceId) } : {};
      
      const logs = await prisma.log.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        take: 50, // Limit to last 50 logs
        include: {
          device: {
            select: {
              id: true,
              name: true,
              ipAddress: true
            }
          }
        }
      });
      
      res.status(200).json(logs);
    } catch (error) {
      console.error('Error fetching logs:', error);
      res.status(500).json({ message: 'Gagal mengambil log' });
    }
  } else if (req.method === 'POST') {
    // Handle POST request from Web Serial API
    try {
      const { deviceId, content, command, source } = req.body;

      if (!deviceId || !content) {
        return res.status(400).json({ message: 'deviceId dan content wajib diisi' });
      }

      // Verify device exists and user has access
      const where: any = { id: Number(deviceId) };
      if (req.user?.role === 'engineer') {
        where.userId = req.user.userId;
      }

      const device = await prisma.device.findFirst({ where });

      if (!device) {
        return res.status(404).json({ message: 'Device tidak ditemukan atau Anda tidak memiliki akses' });
      }

      // Save log to database
      const log = await prisma.log.create({
        data: {
          deviceId: Number(deviceId),
          content: content,
          command: command || 'Web Serial API',
          createdAt: new Date()
        }
      });

      console.log(`Log saved from ${source || 'client'} for device ${device.name} (ID: ${deviceId})`);

      res.status(201).json({
        message: 'Log berhasil disimpan',
        logId: log.id,
        deviceName: device.name
      });

    } catch (error: any) {
      console.error('Error saving log:', error);
      res.status(500).json({ message: 'Gagal menyimpan log: ' + error.message });
    }
  } else {
    res.status(405).json({ message: 'Metode tidak diizinkan' });
  }
}

export default verifyToken(handler);
