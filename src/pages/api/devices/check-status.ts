import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../utils/db';
import { verifyToken, AuthenticatedRequest } from '../../../utils/auth';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Metode tidak diizinkan' });
  }

  try {
    let where = {};
    if (req.user?.role === 'engineer') {
        where = { userId: req.user.userId };
    }
    const devices = await prisma.device.findMany({ where });
    const statusUpdates: any[] = [];

    for (const device of devices) {
      let newStatus = device.status;

      // Check Serial port availability
      if (device.connectionType === 'Serial') {
        try {
          const { SerialPort } = require('serialport');
          const availablePorts = await SerialPort.list();
          const portExists = availablePorts.some((p: any) => p.path === device.port);

          // Set status based on port availability
          newStatus = portExists ? 'Connected' : 'Disconnected';

          // Only update if status changed
          if (newStatus !== device.status) {
            await prisma.device.update({
              where: { id: device.id },
              data: { status: newStatus }
            });
            statusUpdates.push({
              id: device.id,
              name: device.name,
              oldStatus: device.status,
              newStatus: newStatus,
              reason: portExists ? `Port ${device.port} available` : `Port ${device.port} not found`
            });
          }
        } catch (err: any) {
          console.error(`Error checking serial port for device ${device.name}:`, err.message);
          // If serialport library is not available, skip this device
          continue;
        }
      }
      // For SSH devices, we keep the current status (only updated when "Ambil Log" is clicked)
    }

    res.status(200).json({
      message: 'Status check completed',
      updates: statusUpdates
    });

  } catch (error: any) {
    console.error('Check Status Error:', error);
    res.status(500).json({ message: 'Gagal mengecek status perangkat: ' + error.message });
  }
}

export default verifyToken(handler);
