import { Router, Response } from 'express';
import { db } from '../db/schema.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';

const router = Router();

interface Preference {
  id: number;
  user_id: number;
  category: string;
  value: string;
  updated_at: string;
}

interface UserWithPrefs {
  id: number;
  name: string;
  display_name: string;
  avatar_color: string;
}

// Preference categories
export const PREFERENCE_CATEGORIES = [
  'food_likes',
  'food_dislikes',
  'dietary_restrictions',
  'availability',
  'work_style',
  'communication',
  'fun_activities',
] as const;

// Get current user's preferences
router.get('/mine', authMiddleware, (req: AuthRequest, res: Response) => {
  const preferences = db
    .prepare('SELECT category, value, updated_at FROM preferences WHERE user_id = ?')
    .all(req.user!.id) as Preference[];

  const prefsMap: Record<string, string> = {};
  for (const pref of preferences) {
    prefsMap[pref.category] = pref.value;
  }

  res.json(prefsMap);
});

// Update current user's preferences
router.put('/mine', authMiddleware, (req: AuthRequest, res: Response) => {
  const preferences = req.body;

  const upsert = db.prepare(`
    INSERT INTO preferences (user_id, category, value, updated_at)
    VALUES (?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(user_id, category) DO UPDATE SET
      value = excluded.value,
      updated_at = CURRENT_TIMESTAMP
  `);

  const transaction = db.transaction(() => {
    for (const [category, value] of Object.entries(preferences)) {
      if (PREFERENCE_CATEGORIES.includes(category as typeof PREFERENCE_CATEGORIES[number])) {
        upsert.run(req.user!.id, category, value);
      }
    }
  });

  transaction();

  res.json({ message: 'Preferences updated successfully' });
});

// Get all users' preferences (group view)
router.get('/all', authMiddleware, (_req: AuthRequest, res: Response) => {
  const users = db
    .prepare('SELECT id, name, display_name, avatar_color FROM users')
    .all() as UserWithPrefs[];

  const preferences = db
    .prepare('SELECT user_id, category, value FROM preferences')
    .all() as Preference[];

  const result = users.map((user) => {
    const userPrefs: Record<string, string> = {};
    for (const pref of preferences) {
      if (pref.user_id === user.id) {
        userPrefs[pref.category] = pref.value;
      }
    }
    return {
      id: user.id,
      name: user.name,
      displayName: user.display_name,
      avatarColor: user.avatar_color,
      preferences: userPrefs,
    };
  });

  res.json(result);
});

export default router;
