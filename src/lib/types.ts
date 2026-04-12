export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type ProjectStatus = 'active' | 'on_hold' | 'completed' | 'archived';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  projectId: string | null;
  dueDate: string | null; // ISO string
  tags: string[];
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  color: string; // hex color for project badge
  icon: string; // emoji
  createdAt: string;
  updatedAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  date: string; // ISO date string
  time: string | null; // HH:mm or null for all-day
  endTime: string | null;
  color: string;
  taskId: string | null; // linked task
  projectId: string | null;
}

export interface AppState {
  tasks: Task[];
  projects: Project[];
  events: CalendarEvent[];
}
