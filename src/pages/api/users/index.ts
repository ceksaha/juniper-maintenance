import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../utils/db';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Verify JWT token
function verifyToken(req: NextApiRequest): any {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;

  const token = authHeader.split(' ')[1];
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '4mb',
    },
  },
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Verify authentication
  const user = verifyToken(req);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Only administrator can manage users
  if (user.role !== 'administrator') {
    return res.status(403).json({ error: 'Forbidden: Administrator access required' });
  }

  try {
    switch (req.method) {
      case 'GET':
        // Get all users
        const users = await prisma.user.findMany({
          select: {
            id: true,
            email: true,
            username: true,
            role: true,
            photoUrl: true,
            createdAt: true,
            updatedAt: true
          },
          orderBy: { createdAt: 'desc' }
        });
        return res.status(200).json(users);

      case 'POST':
        // Create new user
        const { email, username, password, role } = req.body;
        console.log('Creating user with data:', { email, username, role, hasPassword: !!password });

        if (!email || !username || !password || !role) {
          console.log('Missing required fields:', { email: !!email, username: !!username, password: !!password, role: !!role });
          return res.status(400).json({ error: 'Missing required fields' });
        }

        if (role !== 'engineer' && role !== 'administrator') {
          console.log('Invalid role:', role);
          return res.status(400).json({ error: 'Invalid role' });
        }

        // Check if user already exists
        const existingUser = await prisma.user.findFirst({
          where: {
            OR: [
              { email },
              { username }
            ]
          }
        });

        if (existingUser) {
          console.log('User already exists:', existingUser.username);
          return res.status(400).json({ error: 'User with this email or username already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        console.log('Password hashed successfully');

        // Create user
        const newUser = await prisma.user.create({
          data: {
            email,
            username,
            password: hashedPassword,
            role,
            photoUrl: req.body.photoUrl,
            updatedAt: new Date()
          },
          select: {
            id: true,
            email: true,
            username: true,
            role: true,
            photoUrl: true,
            createdAt: true
          }
        });

        console.log('User created successfully:', newUser.username);
        return res.status(201).json(newUser);

      default:
        return res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error: any) {
    console.error('User management error:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
