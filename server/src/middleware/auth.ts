import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'group-meet-secret-key-change-in-production';

export interface AuthRequest extends Request {
  user?: {
    id: number;
    name: string;
    displayName: string;
  };
}

export function generateToken(user: { id: number; name: string; displayName: string }) {
  return jwt.sign(
    { id: user.id, name: user.name, displayName: user.displayName },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyToken(token: string) {
  return jwt.verify(token, JWT_SECRET) as { id: number; name: string; displayName: string };
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.cookies?.token;

  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}
