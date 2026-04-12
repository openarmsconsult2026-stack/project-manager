'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, Task, Project, CalendarEvent, TaskStatus } from './types';

export function useAppState() {
  const [state, setState] = useState<AppState>({ tasks: [], projects: [], events: [] });
  const [loaded, setLoaded] = useState(false);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);

  // Fetch data from server
  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/data');
      if (!res.ok) throw new Error('Failed to fetch data');
      const data: AppState = await res.json();
      if (isMountedRef.current) {
        setState(data);
        if (!loaded) setLoaded(true);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  }, [loaded]);

  // Initial fetch and polling setup
  useEffect(() => {
    isMountedRef.current = true;

    fetchData();

    // Poll server every 3s so state stays fresh if the data file is edited
    // externally (e.g. by another tab or by hand).
    pollIntervalRef.current = setInterval(() => {
      if (isMountedRef.current) {
        fetchData();
      }
    }, 3000);

    return () => {
      isMountedRef.current = false;
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [fetchData]);

  // Tasks
  const addTask = useCallback((partial: Partial<Task> & { title: string }) => {
    // Optimistic update
    const tempTask: Task = {
      id: `temp-${Date.now()}`,
      title: partial.title,
      status: partial.status || 'todo',
      priority: partial.priority || 'medium',
      projectId: partial.projectId || null,
      dueDate: partial.dueDate || null,
      tags: partial.tags || [],
      description: partial.description || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: null,
    };

    setState(prev => ({ ...prev, tasks: [...prev.tasks, tempTask] }));

    // API call
    fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(partial),
    })
      .then(res => res.json())
      .then((task: Task) => {
        if (isMountedRef.current) {
          setState(prev => ({
            ...prev,
            tasks: prev.tasks.map(t => t.id === tempTask.id ? task : t),
          }));
        }
      })
      .catch(() => {
        // On error, refetch to correct state
        fetchData();
      });

    return tempTask;
  }, [fetchData]);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    // Optimistic update
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t =>
        t.id === id
          ? {
              ...t,
              ...updates,
              updatedAt: new Date().toISOString(),
              completedAt: updates.status === 'done' ? new Date().toISOString() : t.completedAt,
            }
          : t
      ),
    }));

    // API call
    fetch(`/api/tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    })
      .catch(() => {
        // On error, refetch to correct state
        fetchData();
      });
  }, [fetchData]);

  const deleteTask = useCallback((id: string) => {
    // Optimistic update
    setState(prev => ({ ...prev, tasks: prev.tasks.filter(t => t.id !== id) }));

    // API call
    fetch(`/api/tasks/${id}`, { method: 'DELETE' })
      .catch(() => {
        // On error, refetch to correct state
        fetchData();
      });
  }, [fetchData]);

  const moveTask = useCallback((id: string, status: TaskStatus) => {
    updateTask(id, { status });
  }, [updateTask]);

  // Projects
  const addProject = useCallback((partial: Partial<Project> & { name: string }) => {
    // Optimistic update
    const tempProject: Project = {
      id: `temp-${Date.now()}`,
      name: partial.name,
      color: partial.color || '#00b4d8',
      icon: partial.icon || '\u{1F4C1}',
      status: partial.status || 'active',
      description: partial.description || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setState(prev => ({ ...prev, projects: [...prev.projects, tempProject] }));

    // API call
    fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(partial),
    })
      .then(res => res.json())
      .then((project: Project) => {
        if (isMountedRef.current) {
          setState(prev => ({
            ...prev,
            projects: prev.projects.map(p => p.id === tempProject.id ? project : p),
          }));
        }
      })
      .catch(() => {
        // On error, refetch to correct state
        fetchData();
      });

    return tempProject;
  }, [fetchData]);

  const updateProject = useCallback((id: string, updates: Partial<Project>) => {
    // Optimistic update
    setState(prev => ({
      ...prev,
      projects: prev.projects.map(p =>
        p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
      ),
    }));

    // API call
    fetch(`/api/projects/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    })
      .catch(() => {
        // On error, refetch to correct state
        fetchData();
      });
  }, [fetchData]);

  const deleteProject = useCallback((id: string) => {
    // Optimistic update
    setState(prev => ({
      ...prev,
      projects: prev.projects.filter(p => p.id !== id),
      tasks: prev.tasks.map(t => t.projectId === id ? { ...t, projectId: null } : t),
    }));

    // API call
    fetch(`/api/projects/${id}`, { method: 'DELETE' })
      .catch(() => {
        // On error, refetch to correct state
        fetchData();
      });
  }, [fetchData]);

  // Events
  const addEvent = useCallback((partial: Partial<CalendarEvent> & { title: string; date: string }) => {
    // Optimistic update
    const tempEvent: CalendarEvent = {
      id: `temp-${Date.now()}`,
      title: partial.title,
      date: partial.date,
      description: partial.description || '',
      time: partial.time || null,
      endTime: partial.endTime || null,
      color: partial.color || '#00b4d8',
      taskId: partial.taskId || null,
      projectId: partial.projectId || null,
    };

    setState(prev => ({ ...prev, events: [...prev.events, tempEvent] }));

    // API call
    fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(partial),
    })
      .then(res => res.json())
      .then((event: CalendarEvent) => {
        if (isMountedRef.current) {
          setState(prev => ({
            ...prev,
            events: prev.events.map(e => e.id === tempEvent.id ? event : e),
          }));
        }
      })
      .catch(() => {
        // On error, refetch to correct state
        fetchData();
      });

    return tempEvent;
  }, [fetchData]);

  const updateEvent = useCallback((id: string, updates: Partial<CalendarEvent>) => {
    // Optimistic update
    setState(prev => ({
      ...prev,
      events: prev.events.map(e => (e.id === id ? { ...e, ...updates } : e)),
    }));

    // API call
    fetch(`/api/events/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    })
      .catch(() => {
        // On error, refetch to correct state
        fetchData();
      });
  }, [fetchData]);

  const deleteEvent = useCallback((id: string) => {
    // Optimistic update
    setState(prev => ({ ...prev, events: prev.events.filter(e => e.id !== id) }));

    // API call
    fetch(`/api/events/${id}`, { method: 'DELETE' })
      .catch(() => {
        // On error, refetch to correct state
        fetchData();
      });
  }, [fetchData]);

  return {
    ...state,
    loaded,
    addTask, updateTask, deleteTask, moveTask,
    addProject, updateProject, deleteProject,
    addEvent, updateEvent, deleteEvent,
  };
}
