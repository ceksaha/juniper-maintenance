import { NextApiRequest, NextApiResponse } from 'next';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'juniper-maintenance-secret-key-2024';

export interface AuthenticatedRequest extends NextApiRequest {
  user?: {
    userId: number;
    username: string;
    role: string;
  };
}

export const verifyToken = (handler: (req: AuthenticatedRequest, res: NextApiResponse) => Promise<void> | void) => {
  return async (req: AuthenticatedRequest, res: NextApiResponse) => {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      req.user = decoded;
      return handler(req, res);
    } catch (error) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
  };
};
