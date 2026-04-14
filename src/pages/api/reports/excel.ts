import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../utils/db';
import * as XLSX from 'xlsx';
import { verifyToken, AuthenticatedRequest } from '../../../utils/auth';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    try {
      const devices = await prisma.device.findMany({
        include: {
          log: {
            orderBy: { createdAt: 'desc' },
            take: 1
          }
        }
      });

      // Create workbook
      const wb = XLSX.utils.book_new();

      // Summary Sheet
      const summaryData = devices.map(device => ({
        'Device Name': device.name,
        'IP Address': device.ipAddress,
        'Location': device.location || '-',
        'Status': device.status,
        'Last Updated': device.log[0]?.createdAt.toISOString() || 'No logs'
      }));

      const summarySheet = XLSX.utils.json_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary');

      // Individual device sheets
      devices.forEach((device, index) => {
        if (device.log.length > 0) {
          const logContent = device.log[0].content;
          const logLines = logContent.split('\n').map(line => ({ 'Log Output': line }));
          
          const deviceSheet = XLSX.utils.json_to_sheet(logLines);
          const sheetName = `${device.name.substring(0, 20)}_${index + 1}`;
          XLSX.utils.book_append_sheet(wb, deviceSheet, sheetName);
        }
      });

      // Generate buffer
      const excelBuffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

      // Set headers for download
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename=network-report-${Date.now()}.xlsx`);
      
      res.status(200).send(excelBuffer);
    } catch (error: any) {
      console.error('Excel Generation Error:', error);
      res.status(500).json({ message: 'Gagal membuat laporan Excel: ' + error.message });
    }
  } else {
    res.status(405).json({ message: 'Metode tidak diizinkan' });
  }
}

export default verifyToken(handler);
