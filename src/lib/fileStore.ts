import fs from 'fs';
import path from 'path';
import { AppState, Task, Project, CalendarEvent } from './types';
import { v4 as uuidv4 } from 'uuid';

// Data directory is configurable via PROJECTFLOW_DATA_DIR so tests can
// point it at a tmp directory without touching the real data.json.
// Resolved lazily on each call so the env var can be changed between tests.
function dataDir(): string {
  return process.env.PROJECTFLOW_DATA_DIR || process.cwd();
}
function dataFile(): string {
  return path.join(dataDir(), 'data.json');
}
function seedFile(): string {
  return path.join(dataDir(), 'data.example.json');
}

const defaultState: AppState = { tasks: [], projects: [], events: [] };

// Bootstrap data.json from data.example.json on first run. Keeps user
// state gitignored while the seed is checked into source control.
function ensureDataFile(): void {
  const target = dataFile();
  if (fs.existsSync(target)) return;
  try {
    const seed = seedFile();
    if (fs.existsSync(seed)) {
      fs.copyFileSync(seed, target);
    } else {
      fs.writeFileSync(target, JSON.stringify(defaultState, null, 2), 'utf-8');
    }
  } catch {
    // Fall through — readData() will return defaultState.
  }
}

export function readData(): AppState {
  try {
    ensureDataFile();
    const target = dataFile();
    if (!fs.existsSync(target)) return defaultState;
    const raw = fs.readFileSync(target, 'utf-8');
    return JSON.parse(raw) as AppState;
  } catch {
    return defaultState;
  }
}

export function writeData(state: AppState): void {
  fs.writeFileSync(dataFile(), JSON.stringify(state, null, 2), 'utf-8');
}

// Tasks
export function addTask(partial: Partial<Task> & { title: string }): Task {
  const state = readData();
  const now = new Date().toISOString();
  const task: Task = {
    id: partial.id || uuidv4(),
    title: partial.title,
    description: partial.description || '',
    status: partial.status || 'todo',
    priority: partial.priority || 'medium',
    projectId: partial.projectId || null,
    dueDate: partial.dueDate || null,
    tags: partial.tags || [],
    createdAt: now,
    updatedAt: now,
    completedAt: null,
  };
  state.tasks.push(task);
  writeData(state);
  return task;
}

export function updateTask(id: string, updates: Partial<Task>): Task | null {
  const state = readData();
  const idx = state.tasks.findIndex(t => t.id === id);
  if (idx === -1) return null;
  state.tasks[idx] = {
    ...state.tasks[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
    completedAt: updates.status === 'done' ? new Date().toISOString() : state.tasks[idx].completedAt,
  };
  writeData(state);
  return state.tasks[idx];
}

export function deleteTask(id: string): boolean {
  const state = readData();
  const len = state.tasks.length;
  state.tasks = state.tasks.filter(t => t.id !== id);
  if (state.tasks.length === len) return false;
  writeData(state);
  return true;
}

// Projects
export function addProject(partial: Partial<Project> & { name: string }): Project {
  const state = readData();
  const now = new Date().toISOString();
  const project: Project = {
    id: partial.id || uuidv4(),
    name: partial.name,
    description: partial.description || '',
    status: partial.status || 'active',
    color: partial.color || '#00b4d8',
    icon: partial.icon || '📁',
    createdAt: now,
    updatedAt: now,
  };
  state.projects.push(project);
  writeData(state);
  return project;
}

export function updateProject(id: string, updates: Partial<Project>): Project | null {
  const state = readData();
  const idx = state.projects.findIndex(p => p.id === id);
  if (idx === -1) return null;
  state.projects[idx] = {
    ...state.projects[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  writeData(state);
  return state.projects[idx];
}

export function deleteProject(id: string): boolean {
  const state = readData();
  const len = state.projects.length;
  state.projects = state.projects.filter(p => p.id !== id);
  // Unlink tasks from deleted project
  state.tasks = state.tasks.map(t => t.projectId === id ? { ...t, projectId: null } : t);
  if (state.projects.length === len) return false;
  writeData(state);
  return true;
}

// Events
export function addEvent(partial: Partial<CalendarEvent> & { title: string; date: string }): CalendarEvent {
  const state = readData();
  const event: CalendarEvent = {
    id: partial.id || uuidv4(),
    title: partial.title,
    description: partial.description || '',
    date: partial.date,
    time: partial.time || null,
    endTime: partial.endTime || null,
    color: partial.color || '#00b4d8',
    taskId: partial.taskId || null,
    projectId: partial.projectId || null,
  };
  state.events.push(event);
  writeData(state);
  return event;
}

export function updateEvent(id: string, updates: Partial<CalendarEvent>): CalendarEvent | null {
  const state = readData();
  const idx = state.events.findIndex(e => e.id === id);
  if (idx === -1) return null;
  state.events[idx] = { ...state.events[idx], ...updates };
  writeData(state);
  return state.events[idx];
}

export function deleteEvent(id: string): boolean {
  const state = readData();
  const len = state.events.length;
  state.events = state.events.filter(e => e.id !== id);
  if (state.events.length === len) return false;
  writeData(state);
  return true;
}
