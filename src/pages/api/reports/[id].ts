import { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
// import { verifyToken } from '../../../utils/auth';

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Authentication temporarily bypassed
  // const user = verifyToken(req);
  // if (!user) {
  //   return res.status(401).json({ error: 'Unauthorized' });
  // }

  const { id } = req.query;

  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!id || Array.isArray(id)) {
    return res.status(400).json({ error: 'Invalid report ID' });
  }

  try {
    await prisma.report.delete({
      where: {
        id: parseInt(id)
      }
    });

    return res.status(200).json({ message: 'Report deleted successfully' });
  } catch (error) {
    console.error('Error deleting report:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
