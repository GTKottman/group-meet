import type { User, UserListItem, Preferences, UserWithPreferences, Task } from '../types';

const API_BASE = '/api';

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    credentials: 'include',
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return res.json();
}

// Auth API
export const auth = {
  getUsers: () => request<UserListItem[]>('/auth/users'),
  
  login: (name: string, password: string) =>
    request<User>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ name, password }),
    }),
  
  logout: () =>
    request<{ message: string }>('/auth/logout', { method: 'POST' }),
  
  me: () => request<User>('/auth/me'),
  
  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ message: string }>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
};

// Preferences API
export const preferences = {
  getMine: () => request<Preferences>('/preferences/mine'),
  
  updateMine: (prefs: Preferences) =>
    request<{ message: string }>('/preferences/mine', {
      method: 'PUT',
      body: JSON.stringify(prefs),
    }),
  
  getAll: () => request<UserWithPreferences[]>('/preferences/all'),
};

// Tasks API
export const tasks = {
  getAll: () => request<Task[]>('/tasks'),
  
  create: (task: { title: string; description?: string; status?: string; assignedTo?: number | null }) =>
    request<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(task),
    }),
  
  update: (id: number, task: Partial<{ title: string; description: string; status: string; assignedTo: number | null }>) =>
    request<Task>(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(task),
    }),
  
  move: (id: number, status: string, position: number) =>
    request<Task>(`/tasks/${id}/move`, {
      method: 'PUT',
      body: JSON.stringify({ status, position }),
    }),
  
  delete: (id: number) =>
    request<{ message: string }>(`/tasks/${id}`, { method: 'DELETE' }),
  
  getUsers: () => request<UserListItem[]>('/tasks/users'),
};
