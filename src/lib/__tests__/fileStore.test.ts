import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import {
  readData,
  writeData,
  addTask,
  updateTask,
  deleteTask,
  addProject,
  deleteProject,
  addEvent,
} from '../fileStore';

// Each test runs against a fresh tmp directory so there is zero chance
// of touching the real data.json. PROJECTFLOW_DATA_DIR is resolved
// lazily inside fileStore so setting it here (before each call) works.
let tmpDir: string;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'projectflow-test-'));
  process.env.PROJECTFLOW_DATA_DIR = tmpDir;
});

afterEach(() => {
  delete process.env.PROJECTFLOW_DATA_DIR;
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

describe('fileStore bootstrap', () => {
  it('returns empty state when no data and no seed exist', () => {
    const state = readData();
    expect(state).toEqual({ tasks: [], projects: [], events: [] });
  });

  it('copies data.example.json to data.json on first read', () => {
    const seed = {
      projects: [{ id: 'p1', name: 'Seed Project', description: '', status: 'active', color: '#000', icon: '📁', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' }],
      tasks: [],
      events: [],
    };
    fs.writeFileSync(path.join(tmpDir, 'data.example.json'), JSON.stringify(seed));

    const state = readData();
    expect(state.projects).toHaveLength(1);
    expect(state.projects[0].name).toBe('Seed Project');
    // After read, the runtime data.json should exist and match the seed.
    expect(fs.existsSync(path.join(tmpDir, 'data.json'))).toBe(true);
  });

  it('does not re-seed if data.json already exists', () => {
    writeData({ tasks: [], projects: [{ id: 'p-user', name: 'User Project', description: '', status: 'active', color: '#111', icon: '📁', createdAt: '2026-02-01T00:00:00Z', updatedAt: '2026-02-01T00:00:00Z' }], events: [] });
    // Write a different seed file — readData should NOT overwrite the user's data.
    fs.writeFileSync(path.join(tmpDir, 'data.example.json'), JSON.stringify({ tasks: [], projects: [{ id: 'p-seed', name: 'Seed' }], events: [] }));

    const state = readData();
    expect(state.projects[0].id).toBe('p-user');
  });
});

describe('fileStore task CRUD', () => {
  it('adds a task and persists it', () => {
    const task = addTask({ title: 'Write tests' });
    expect(task.id).toBeDefined();
    expect(task.title).toBe('Write tests');
    expect(task.status).toBe('todo');

    const state = readData();
    expect(state.tasks).toHaveLength(1);
    expect(state.tasks[0].id).toBe(task.id);
  });

  it('updates a task and sets completedAt when status moves to done', () => {
    const task = addTask({ title: 'Move to done' });
    expect(task.completedAt).toBeNull();

    const updated = updateTask(task.id, { status: 'done' });
    expect(updated).not.toBeNull();
    expect(updated!.status).toBe('done');
    expect(updated!.completedAt).not.toBeNull();
  });

  it('deleteTask removes the task; returns false for unknown id', () => {
    const task = addTask({ title: 'Will be deleted' });
    expect(deleteTask(task.id)).toBe(true);
    expect(readData().tasks).toHaveLength(0);

    expect(deleteTask('nonexistent-id')).toBe(false);
  });
});

describe('fileStore relational integrity', () => {
  it('unlinks tasks from a project when the project is deleted', () => {
    const project = addProject({ name: 'Parent' });
    const task = addTask({ title: 'Child task', projectId: project.id });
    expect(task.projectId).toBe(project.id);

    deleteProject(project.id);

    const state = readData();
    expect(state.projects).toHaveLength(0);
    // Task should still exist but with projectId set to null.
    expect(state.tasks).toHaveLength(1);
    expect(state.tasks[0].projectId).toBeNull();
  });

  it('preserves event taskId/projectId references when events are added', () => {
    const project = addProject({ name: 'Sprint' });
    const task = addTask({ title: 'Ship it', projectId: project.id });
    const event = addEvent({
      title: 'Review',
      date: '2026-06-01',
      taskId: task.id,
      projectId: project.id,
    });

    const state = readData();
    expect(state.events).toHaveLength(1);
    expect(state.events[0].taskId).toBe(task.id);
    expect(state.events[0].projectId).toBe(project.id);
  });
});
