import { NextApiRequest, NextApiResponse } from 'next';
import { verifyToken, AuthenticatedRequest } from '../../utils/auth';
import { prisma } from '../../utils/db';
import { Parser } from 'json2csv';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    try {
      const reports = await prisma.report.findMany();

      const fields = ['id', 'deviceId', 'filePath', 'createdAt'];
      const opts = { fields };

      const parser = new Parser(opts);
      const csv = parser.parse(reports);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="reports.csv"');
      res.status(200).send(csv);
    } catch (error) {
      console.error('Failed to download reports:', error);
      res.status(500).json({ message: 'Failed to download reports' });
    }
  } else {
    res.status(405).json({ message: 'Method Not Allowed' });
  }
}

export default verifyToken(handler);