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
  const { id } = req.query;
  const userId = Number(id);

  if (isNaN(userId)) {
    return res.status(400).json({ error: 'Invalid user ID' });
  }

  // Verify authentication
  const user = verifyToken(req);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Allow administrator or the user themselves
  if (user.role !== 'administrator' && user.userId !== userId && user.id !== userId) {
    return res.status(403).json({ error: 'Forbidden: Access denied' });
  }

  try {
    switch (req.method) {
      case 'PUT':
        // Update user
        const { email, username, password, role } = req.body;

        const updateData: any = {};
        if (email) updateData.email = email;
        if (username) updateData.username = username;
        
        // Only admin can change role
        if (role && user.role === 'administrator') {
            if (role !== 'engineer' && role !== 'administrator') {
                return res.status(400).json({ error: 'Invalid role' });
            }
            updateData.role = role;
        }

        if (password) {
          updateData.password = await bcrypt.hash(password, 10);
        }
        if (req.body.photoUrl !== undefined) {
          updateData.photoUrl = req.body.photoUrl;
        }

        const updatedUser = await prisma.user.update({
          where: { id: userId },
          data: updateData,
          select: {
            id: true,
            email: true,
            username: true,
            role: true,
            photoUrl: true,
            createdAt: true,
            updatedAt: true
          }
        });

        return res.status(200).json(updatedUser);

      case 'DELETE':
        // Delete user
        // Prevent deleting self
        if (user.id === userId) {
             return res.status(400).json({ error: 'Cannot delete your own account' });
        }

        await prisma.user.delete({
          where: { id: userId }
        });

        return res.status(200).json({ message: 'User deleted successfully' });

      default:
        return res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error: any) {
    if (error.code === 'P2002') {
        return res.status(400).json({ error: 'Email or username already exists' });
    }
    console.error('User management error:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
