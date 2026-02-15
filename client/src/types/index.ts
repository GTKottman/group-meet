export interface User {
  id: number;
  name: string;
  displayName: string;
  avatarColor: string;
}

export interface UserListItem {
  id: number;
  name: string;
  display_name: string;
  avatar_color: string;
}

export interface Preferences {
  food_likes?: string;
  food_dislikes?: string;
  dietary_restrictions?: string;
  availability?: string;
  work_style?: string;
  communication?: string;
  fun_activities?: string;
}

export interface UserWithPreferences extends User {
  preferences: Preferences;
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: 'todo' | 'in_progress' | 'done';
  assigned_to: number | null;
  assigned_to_name: string | null;
  assigned_to_color: string | null;
  created_by: number;
  position: number;
  created_at: string;
}

export type TaskStatus = 'todo' | 'in_progress' | 'done';

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};

export const PREFERENCE_LABELS: Record<keyof Preferences, string> = {
  food_likes: 'Food I Like',
  food_dislikes: 'Food I Dislike',
  dietary_restrictions: 'Dietary Restrictions',
  availability: 'Schedule Availability',
  work_style: 'Work Style',
  communication: 'Preferred Communication',
  fun_activities: 'Fun Activity Ideas',
};
