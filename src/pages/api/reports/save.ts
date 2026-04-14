import { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { verifyToken, AuthenticatedRequest } from '../../../utils/auth';

const prisma = new PrismaClient();

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*'); // In production, replace '*' with specific allowed domains if needed
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  );

  // Handle OPTIONS request (Preflight)
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { deviceId, reportData } = req.body;

    console.log('Received save request:', { 
      deviceId, 
      reportDataKeys: reportData ? Object.keys(reportData) : null,
      photosCount: reportData?.photos?.length,
      userId: req.user?.userId
    });

    if (!deviceId || !reportData) {
      return res.status(400).json({ error: 'Missing deviceId or reportData' });
    }

    // Convert reportData object to JSON string
    const dataString = JSON.stringify(reportData);

    const report = await prisma.report.create({
      data: {
        deviceId: Number(deviceId),
        data: dataString,
        type: 'SITE_REPORT',
        userId: req.user?.userId,
        filePath: null // Not using file path for now
      },
    });

    return res.status(201).json({ message: 'Report saved successfully', reportId: report.id });
  } catch (error) {
    console.error('Error saving report:', error);
    return res.status(500).json({ error: 'Internal server error', details: String(error) });
  }
}

export default verifyToken(handler);

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};
