import { Router, Response } from 'express';
import { db } from '../db/schema.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';

const router = Router();

interface Task {
  id: number;
  title: string;
  description: string | null;
  status: 'todo' | 'in_progress' | 'done';
  assigned_to: number | null;
  created_by: number;
  position: number;
  created_at: string;
}

interface User {
  id: number;
  name: string;
  display_name: string;
  avatar_color: string;
}

// Get all tasks
router.get('/', authMiddleware, (_req: AuthRequest, res: Response) => {
  const tasks = db
    .prepare(`
      SELECT 
        t.id, t.title, t.description, t.status, t.assigned_to, t.created_by, t.position, t.created_at,
        u.display_name as assigned_to_name, u.avatar_color as assigned_to_color
      FROM tasks t
      LEFT JOIN users u ON t.assigned_to = u.id
      ORDER BY t.position ASC
    `)
    .all();

  res.json(tasks);
});

// Create a new task
router.post('/', authMiddleware, (req: AuthRequest, res: Response) => {
  const { title, description, status = 'todo', assignedTo } = req.body;

  if (!title) {
    res.status(400).json({ error: 'Title is required' });
    return;
  }

  // Get the maximum position for the status column
  const maxPos = db
    .prepare('SELECT COALESCE(MAX(position), -1) as maxPos FROM tasks WHERE status = ?')
    .get(status) as { maxPos: number };

  const result = db
    .prepare(`
      INSERT INTO tasks (title, description, status, assigned_to, created_by, position)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    .run(title, description || null, status, assignedTo || null, req.user!.id, maxPos.maxPos + 1);

  const task = db
    .prepare(`
      SELECT 
        t.id, t.title, t.description, t.status, t.assigned_to, t.created_by, t.position, t.created_at,
        u.display_name as assigned_to_name, u.avatar_color as assigned_to_color
      FROM tasks t
      LEFT JOIN users u ON t.assigned_to = u.id
      WHERE t.id = ?
    `)
    .get(result.lastInsertRowid);

  res.status(201).json(task);
});

// Update a task
router.put('/:id', authMiddleware, (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { title, description, status, assignedTo } = req.body;

  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as Task | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  db.prepare(`
    UPDATE tasks SET
      title = COALESCE(?, title),
      description = COALESCE(?, description),
      status = COALESCE(?, status),
      assigned_to = ?
    WHERE id = ?
  `).run(
    title || null,
    description !== undefined ? description : null,
    status || null,
    assignedTo !== undefined ? assignedTo : existing.assigned_to,
    id
  );

  const task = db
    .prepare(`
      SELECT 
        t.id, t.title, t.description, t.status, t.assigned_to, t.created_by, t.position, t.created_at,
        u.display_name as assigned_to_name, u.avatar_color as assigned_to_color
      FROM tasks t
      LEFT JOIN users u ON t.assigned_to = u.id
      WHERE t.id = ?
    `)
    .get(id);

  res.json(task);
});

// Move a task (update status and position)
router.put('/:id/move', authMiddleware, (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { status, position } = req.body;

  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as Task | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  const transaction = db.transaction(() => {
    // If status changed, update positions in both columns
    if (status !== existing.status) {
      // Decrease positions in old column
      db.prepare(`
        UPDATE tasks SET position = position - 1
        WHERE status = ? AND position > ?
      `).run(existing.status, existing.position);

      // Increase positions in new column to make room
      db.prepare(`
        UPDATE tasks SET position = position + 1
        WHERE status = ? AND position >= ?
      `).run(status, position);
    } else {
      // Same column, just reorder
      if (position > existing.position) {
        db.prepare(`
          UPDATE tasks SET position = position - 1
          WHERE status = ? AND position > ? AND position <= ?
        `).run(status, existing.position, position);
      } else if (position < existing.position) {
        db.prepare(`
          UPDATE tasks SET position = position + 1
          WHERE status = ? AND position >= ? AND position < ?
        `).run(status, position, existing.position);
      }
    }

    // Update the moved task
    db.prepare('UPDATE tasks SET status = ?, position = ? WHERE id = ?').run(status, position, id);
  });

  transaction();

  const task = db
    .prepare(`
      SELECT 
        t.id, t.title, t.description, t.status, t.assigned_to, t.created_by, t.position, t.created_at,
        u.display_name as assigned_to_name, u.avatar_color as assigned_to_color
      FROM tasks t
      LEFT JOIN users u ON t.assigned_to = u.id
      WHERE t.id = ?
    `)
    .get(id);

  res.json(task);
});

// Delete a task
router.delete('/:id', authMiddleware, (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as Task | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  db.transaction(() => {
    // Delete the task
    db.prepare('DELETE FROM tasks WHERE id = ?').run(id);

    // Update positions for remaining tasks in the column
    db.prepare(`
      UPDATE tasks SET position = position - 1
      WHERE status = ? AND position > ?
    `).run(existing.status, existing.position);
  })();

  res.json({ message: 'Task deleted successfully' });
});

// Get all users (for task assignment)
router.get('/users', authMiddleware, (_req: AuthRequest, res: Response) => {
  const users = db
    .prepare('SELECT id, name, display_name, avatar_color FROM users')
    .all() as User[];

  res.json(users);
});

export default router;
