import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db/schema.js';
import { generateToken, authMiddleware, AuthRequest } from '../middleware/auth.js';

const router = Router();

interface User {
  id: number;
  name: string;
  display_name: string;
  password_hash: string;
  avatar_color: string;
}

// Get all users (for login dropdown)
router.get('/users', (_req: Request, res: Response) => {
  const users = db.prepare('SELECT id, name, display_name, avatar_color FROM users').all();
  res.json(users);
});

// Login
router.post('/login', (req: Request, res: Response) => {
  const { name, password } = req.body;

  if (!name || !password) {
    res.status(400).json({ error: 'Name and password required' });
    return;
  }

  const user = db.prepare('SELECT * FROM users WHERE name = ?').get(name) as User | undefined;

  if (!user) {
    res.status(401).json({ error: 'User not found' });
    return;
  }

  const validPassword = bcrypt.compareSync(password, user.password_hash);

  if (!validPassword) {
    res.status(401).json({ error: 'Invalid password' });
    return;
  }

  const token = generateToken({
    id: user.id,
    name: user.name,
    displayName: user.display_name,
  });

  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  res.json({
    id: user.id,
    name: user.name,
    displayName: user.display_name,
    avatarColor: user.avatar_color,
  });
});

// Logout
router.post('/logout', (_req: Request, res: Response) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully' });
});

// Get current user
router.get('/me', authMiddleware, (req: AuthRequest, res: Response) => {
  const user = db.prepare('SELECT id, name, display_name, avatar_color FROM users WHERE id = ?').get(req.user!.id) as User | undefined;

  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  res.json({
    id: user.id,
    name: user.name,
    displayName: user.display_name,
    avatarColor: user.avatar_color,
  });
});

// Change password
router.post('/change-password', authMiddleware, (req: AuthRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    res.status(400).json({ error: 'Current and new password required' });
    return;
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user!.id) as User | undefined;

  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  const validPassword = bcrypt.compareSync(currentPassword, user.password_hash);

  if (!validPassword) {
    res.status(401).json({ error: 'Current password is incorrect' });
    return;
  }

  const newHash = bcrypt.hashSync(newPassword, 10);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, user.id);

  res.json({ message: 'Password changed successfully' });
});

export default router;
