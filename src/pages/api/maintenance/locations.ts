import { PrismaClient } from '@prisma/client';
import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyToken, AuthenticatedRequest } from '../../../utils/auth';

const prisma = new PrismaClient();

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Build query based on user role
    const where: any = {};
    
    // If engineer, only show assigned locations
    if (req.user?.role === 'engineer') {
      where.userId = req.user.userId;
    }

    // Get all unique locations from maintenance targets
    const targets = await prisma.maintenancetarget.findMany({
      where,
      select: {
        location: true
      },
      distinct: ['location'],
      orderBy: {
        location: 'asc'
      }
    });

    const locations = targets.map(t => t.location);
    res.status(200).json(locations);
  } catch (error) {
    console.error('Error fetching locations:', error);
    res.status(500).json({ message: 'Error fetching locations' });
  }
}

export default verifyToken(handler);
