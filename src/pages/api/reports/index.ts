import { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { verifyToken, AuthenticatedRequest } from '../../../utils/auth';

const prisma = new PrismaClient();

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb', // Increase limit for photos
    },
  },
};

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    try {
      const where: any = {
        type: 'SITE_REPORT'
      };

      // If user is engineer, only show their reports
      if (req.user?.role === 'engineer') {
        where.userId = req.user.userId;
      }

      const reports = await prisma.report.findMany({
        where,
        include: {
          device: {
            select: {
              name: true,
              location: true,
              ipAddress: true
            }
          },
          user: {
            select: {
              username: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      const formattedReports = reports.map(report => {
        let deviceName = report.device?.name || 'Unknown Device';
        let location = report.device?.location || 'Unknown Location';
        
        // If device is deleted, try to extract info from report data
        if (!report.device && report.data) {
          try {
            const reportData = JSON.parse(report.data);
            // Try to extract device name and location from the saved report data
            if (reportData.deviceName) {
              deviceName = reportData.deviceName;
            }
            if (reportData.location) {
              location = reportData.location;
            }
          } catch (e) {
            console.error('Error parsing report data:', e);
          }
        }
        
        return {
          id: report.id,
          deviceId: report.deviceId,
          date: report.createdAt,
          deviceName,
          location,
          ipAddress: report.device?.ipAddress || '',
          pic: report.user?.username || 'System',
          data: report.data
        };
      });

      return res.status(200).json(formattedReports);
    } catch (error) {
      console.error('Error fetching reports:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  } else if (req.method === 'POST') {
    try {
      const { deviceId, content, type } = req.body;

      if (!deviceId || !content) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const report = await prisma.report.create({
        data: {
          deviceId: parseInt(deviceId),
          data: content,
          type: type || 'SITE_REPORT',
          userId: req.user?.userId // Save user ID from authenticated request
        }
      });

      return res.status(201).json(report);
    } catch (error) {
      console.error('Error saving report:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}

export default verifyToken(handler);
