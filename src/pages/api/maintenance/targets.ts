import { PrismaClient } from '@prisma/client';
import type { NextApiRequest, NextApiResponse } from 'next';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-this';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Auth Check
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Unauthorized' });

  try {
    jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }

  if (req.method === 'GET') {
    const { month, year } = req.query;
    console.log(`Fetching targets for month: ${month}, year: ${year}`);
    
    if (!month || !year) {
      return res.status(400).json({ message: 'Month and Year are required' });
    }

    try {
      const targets = await prisma.maintenancetarget.findMany({
        where: {
          month: parseInt(month as string),
          year: parseInt(year as string)
        },
        include: {
          user: {
            select: { id: true, username: true }
          }
        },
        orderBy: { location: 'asc' }
      });
      res.status(200).json(targets);
    } catch (error) {
      console.error('Error fetching targets:', error);
      res.status(500).json({ message: 'Error fetching targets', error: String(error) });
    }
  } 
  
  else if (req.method === 'POST') {
    const { location, month, year, userId } = req.body;

    console.log('Received POST target:', { location, month, year, userId });

    try {
      const target = await prisma.maintenancetarget.create({
        data: {
          location,
          month: Number(month), // Ensure number
          year: Number(year),    // Ensure number
          userId: userId ? Number(userId) : null
        }
      });
      res.status(201).json(target);
    } catch (error) {
      console.error('Error creating target:', error);
      res.status(500).json({ message: 'Error creating target', error: String(error) });
    }
  } 
  
  else if (req.method === 'PUT') {
    const { id } = req.query;
    const { location, userId } = req.body;

    if (!id || !location) {
      return res.status(400).json({ message: 'ID and location are required' });
    }

    try {
      const target = await prisma.maintenancetarget.update({
        where: { id: parseInt(id as string) },
        data: { 
          location,
          userId: userId ? Number(userId) : null
        }
      });
      res.status(200).json(target);
    } catch (error) {
      console.error('Error updating target:', error);
      res.status(500).json({ message: 'Error updating target', error: String(error) });
    }
  }
  
  else if (req.method === 'DELETE') {
    const { id } = req.query;

    try {
      await prisma.maintenancetarget.delete({
        where: { id: parseInt(id as string) }
      });
      res.status(200).json({ message: 'Target deleted' });
    } catch (error) {
      res.status(500).json({ message: 'Error deleting target' });
    }
  } 
  
  else {
    res.status(405).json({ message: 'Method not allowed' });
  }
}
