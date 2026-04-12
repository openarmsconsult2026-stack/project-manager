'use client';

import { useState, useMemo } from 'react';
import { useAppState } from '@/lib/useAppState';
import { Project, Task, TaskStatus } from '@/lib/types';
import Modal from '@/components/Modal';

const EMOJI_OPTIONS = ['📁', '🚀', '💼', '🎯', '⚡', '🔥', '💡', '🎨', '🛠️', '📊', '🌟', '🏆'];
const COLOR_OPTIONS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6', '#ec4899', '#14b8a6'];

const STATUS_COLUMNS: { status: TaskStatus; label: string; color: string }[] = [
  { status: 'todo', label: 'To Do', color: '#5d6077' },
  { status: 'in_progress', label: 'In Progress', color: '#06b6d4' },
  { status: 'done', label: 'Done', color: '#10b981' },
];

export default function ProjectsPage() {
  const { tasks, projects, loaded, addProject, updateProject, deleteProject, addTask, updateTask } = useAppState();

  const [viewMode, setViewMode] = useState<'grid' | 'kanban'>('grid');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [newTaskStatus, setNewTaskStatus] = useState<TaskStatus>('todo');

  // Form states
  const [projectForm, setProjectForm] = useState({
    name: '',
    description: '',
    icon: '📁',
    color: '#6366f1',
    status: 'active' as Project['status'],
  });

  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    dueDate: '',
    tags: '',
  });

  const handleOpenProjectModal = (project?: Project) => {
    if (project) {
      setEditingProject(project);
      setProjectForm({
        name: project.name,
        description: project.description,
        icon: project.icon,
        color: project.color,
        status: project.status,
      });
    } else {
      setEditingProject(null);
      setProjectForm({
        name: '',
        description: '',
        icon: '📁',
        color: '#6366f1',
        status: 'active',
      });
    }
    setShowProjectModal(true);
  };

  const handleSaveProject = () => {
    if (!projectForm.name.trim()) return;

    if (editingProject) {
      updateProject(editingProject.id, {
        ...projectForm,
      });
    } else {
      addProject({
        ...projectForm,
      });
    }
    setShowProjectModal(false);
  };

  const handleOpenTaskModal = (status: TaskStatus) => {
    setNewTaskStatus(status);
    setTaskForm({
      title: '',
      description: '',
      priority: 'medium',
      dueDate: '',
      tags: '',
    });
    setShowTaskModal(true);
  };

  const handleSaveTask = () => {
    if (!taskForm.title.trim() || !selectedProject) return;

    addTask({
      title: taskForm.title,
      description: taskForm.description,
      status: newTaskStatus,
      priority: taskForm.priority,
      projectId: selectedProject.id,
      dueDate: taskForm.dueDate || null,
      tags: taskForm.tags ? taskForm.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    });
    setShowTaskModal(false);
  };

  const handleMoveTask = (task: Task, direction: 'left' | 'right') => {
    const currentIndex = STATUS_COLUMNS.findIndex(col => col.status === task.status);
    const newIndex = direction === 'left' ? currentIndex - 1 : currentIndex + 1;

    if (newIndex >= 0 && newIndex < STATUS_COLUMNS.length) {
      updateTask(task.id, {
        status: STATUS_COLUMNS[newIndex].status,
      });
    }
  };

  const getProjectStats = (projectId: string) => {
    const projectTasks = tasks.filter(t => t.projectId === projectId);
    const total = projectTasks.length;
    const completed = projectTasks.filter(t => t.status === 'done').length;
    const inProgress = projectTasks.filter(t => t.status === 'in_progress').length;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, completed, inProgress, progress };
  };

  const projectTasks = useMemo(() => {
    if (!selectedProject) return [];
    return tasks.filter(t => t.projectId === selectedProject.id);
  }, [tasks, selectedProject]);

  if (!loaded) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'var(--bg-primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--text-secondary)',
      }}>
        Loading...
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-primary)',
      color: 'var(--text-primary)',
      padding: '2rem',
    }} className="animate-fade-in">

      {/* Header */}
      <div style={{
        marginBottom: '2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
      }}>
        <div>
          <h1 style={{
            fontSize: '2rem',
            fontWeight: '700',
            margin: 0,
            marginBottom: '0.5rem',
          }}>
            {selectedProject ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <button
                  onClick={() => {
                    setSelectedProject(null);
                    setViewMode('grid');
                  }}
                  style={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    padding: '0.5rem',
                    cursor: 'pointer',
                    color: 'var(--text-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s',
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background = 'var(--bg-card-hover)';
                    e.currentTarget.style.borderColor = 'var(--border-hover)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = 'var(--bg-card)';
                    e.currentTarget.style.borderColor = 'var(--border)';
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </button>
                <span style={{ fontSize: '2rem' }}>{selectedProject.icon}</span>
                {selectedProject.name}
              </span>
            ) : (
              'Projects'
            )}
          </h1>
          <p style={{
            color: 'var(--text-secondary)',
            margin: 0,
            fontSize: '0.95rem',
          }}>
            {selectedProject ? 'Manage tasks across your workflow' : `Manage your ${projects.length} project${projects.length !== 1 ? 's' : ''}`}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          {!selectedProject && (
            <div style={{
              display: 'flex',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              padding: '0.25rem',
            }}>
              <button
                onClick={() => setViewMode('grid')}
                style={{
                  background: viewMode === 'grid' ? 'var(--accent)' : 'transparent',
                  color: viewMode === 'grid' ? 'white' : 'var(--text-secondary)',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '0.5rem 1rem',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  transition: 'all 0.2s',
                }}
              >
                Grid
              </button>
              <button
                onClick={() => setViewMode('kanban')}
                disabled={projects.length === 0}
                style={{
                  background: viewMode === 'kanban' ? 'var(--accent)' : 'transparent',
                  color: viewMode === 'kanban' ? 'white' : 'var(--text-secondary)',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '0.5rem 1rem',
                  cursor: projects.length > 0 ? 'pointer' : 'not-allowed',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  opacity: projects.length === 0 ? 0.5 : 1,
                  transition: 'all 0.2s',
                }}
              >
                Kanban
              </button>
            </div>
          )}

          {!selectedProject && (
            <button
              onClick={() => handleOpenProjectModal()}
              style={{
                background: 'var(--accent)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '0.75rem 1.5rem',
                cursor: 'pointer',
                fontSize: '0.9rem',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                transition: 'all 0.2s',
              }}
              onMouseOver={(e) => e.currentTarget.style.background = 'var(--accent-hover)'}
              onMouseOut={(e) => e.currentTarget.style.background = 'var(--accent)'}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 5v14M5 12h14" />
              </svg>
              New Project
            </button>
          )}
        </div>
      </div>

      {/* Grid View */}
      {viewMode === 'grid' && !selectedProject && (
        <>
          {projects.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '4rem 2rem',
            }}>
              <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📁</div>
              <h2 style={{
                fontSize: '1.5rem',
                fontWeight: '600',
                marginBottom: '0.75rem',
                color: 'var(--text-primary)',
              }}>
                No projects yet
              </h2>
              <p style={{
                color: 'var(--text-secondary)',
                marginBottom: '2rem',
                maxWidth: '400px',
                margin: '0 auto 2rem',
              }}>
                Create your first project to start organizing tasks and tracking progress
              </p>
              <button
                onClick={() => handleOpenProjectModal()}
                style={{
                  background: 'var(--accent)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '0.75rem 1.5rem',
                  cursor: 'pointer',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  transition: 'all 0.2s',
                }}
                onMouseOver={(e) => e.currentTarget.style.background = 'var(--accent-hover)'}
                onMouseOut={(e) => e.currentTarget.style.background = 'var(--accent)'}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                Create Project
              </button>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
              gap: '1.5rem',
            }}>
              {projects.map((project) => {
                const stats = getProjectStats(project.id);

                return (
                  <div
                    key={project.id}
                    className="glass-card"
                    style={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                    onClick={() => {
                      setSelectedProject(project);
                      setViewMode('kanban');
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.background = 'var(--bg-card-hover)';
                      e.currentTarget.style.borderColor = 'var(--border-hover)';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.background = 'var(--bg-card)';
                      e.currentTarget.style.borderColor = 'var(--border)';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    {/* Color accent bar */}
                    <div style={{
                      height: '4px',
                      background: project.color,
                    }} />

                    <div style={{ padding: '1.5rem' }}>
                      {/* Header */}
                      <div style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        marginBottom: '1rem',
                      }}>
                        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flex: 1 }}>
                          <span style={{ fontSize: '2rem' }}>{project.icon}</span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <h3 style={{
                              fontSize: '1.125rem',
                              fontWeight: '600',
                              margin: 0,
                              marginBottom: '0.25rem',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}>
                              {project.name}
                            </h3>
                            <span
                              className="tag-badge"
                              style={{
                                display: 'inline-block',
                                fontSize: '0.75rem',
                                padding: '0.125rem 0.5rem',
                                borderRadius: '4px',
                                background: project.status === 'active' ? 'rgba(16, 185, 129, 0.15)' :
                                           project.status === 'completed' ? 'rgba(99, 102, 241, 0.15)' :
                                           project.status === 'on_hold' ? 'rgba(245, 158, 11, 0.15)' :
                                           'rgba(93, 96, 119, 0.15)',
                                color: project.status === 'active' ? 'var(--success)' :
                                       project.status === 'completed' ? 'var(--accent)' :
                                       project.status === 'on_hold' ? 'var(--warning)' :
                                       'var(--text-muted)',
                                textTransform: 'capitalize',
                              }}
                            >
                              {project.status.replace('_', ' ')}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenProjectModal(project);
                          }}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-secondary)',
                            cursor: 'pointer',
                            padding: '0.25rem',
                            borderRadius: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.2s',
                          }}
                          onMouseOver={(e) => {
                            e.currentTarget.style.background = 'var(--bg-input)';
                            e.currentTarget.style.color = 'var(--text-primary)';
                          }}
                          onMouseOut={(e) => {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = 'var(--text-secondary)';
                          }}
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="1" />
                            <circle cx="12" cy="5" r="1" />
                            <circle cx="12" cy="19" r="1" />
                          </svg>
                        </button>
                      </div>

                      {/* Description */}
                      <p style={{
                        color: 'var(--text-secondary)',
                        fontSize: '0.875rem',
                        margin: '0 0 1.25rem 0',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        minHeight: '2.5rem',
                      }}>
                        {project.description || 'No description'}
                      </p>

                      {/* Stats */}
                      <div style={{
                        display: 'flex',
                        gap: '1.5rem',
                        marginBottom: '1rem',
                        fontSize: '0.875rem',
                      }}>
                        <div>
                          <span style={{ color: 'var(--text-secondary)' }}>Total: </span>
                          <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{stats.total}</span>
                        </div>
                        <div>
                          <span style={{ color: 'var(--text-secondary)' }}>Done: </span>
                          <span style={{ fontWeight: '600', color: 'var(--success)' }}>{stats.completed}</span>
                        </div>
                        <div>
                          <span style={{ color: 'var(--text-secondary)' }}>Active: </span>
                          <span style={{ fontWeight: '600', color: 'var(--info)' }}>{stats.inProgress}</span>
                        </div>
                      </div>

                      {/* Progress bar */}
                      <div>
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: '0.5rem',
                          fontSize: '0.75rem',
                        }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Progress</span>
                          <span style={{ fontWeight: '600', color: project.color }}>{stats.progress}%</span>
                        </div>
                        <div style={{
                          height: '6px',
                          background: 'var(--bg-input)',
                          borderRadius: '3px',
                          overflow: 'hidden',
                        }}>
                          <div style={{
                            width: `${stats.progress}%`,
                            height: '100%',
                            background: project.color,
                            transition: 'width 0.3s ease',
                            borderRadius: '3px',
                          }} />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Global Kanban View - All Projects */}
      {viewMode === 'kanban' && !selectedProject && (
        <div style={{
          display: 'flex',
          gap: '1.5rem',
          overflowX: 'auto',
          paddingBottom: '1rem',
        }}>
          {STATUS_COLUMNS.map((column) => {
            const columnTasks = tasks.filter(t => t.status === column.status);

            return (
              <div
                key={column.status}
                style={{
                  minWidth: '320px',
                  flex: '1',
                  background: 'var(--bg-secondary)',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  flexDirection: 'column',
                  maxHeight: 'calc(100vh - 200px)',
                }}
              >
                {/* Column header */}
                <div style={{
                  padding: '1rem 1.25rem',
                  borderBottom: '1px solid var(--border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'var(--bg-card)',
                  borderTopLeftRadius: '12px',
                  borderTopRightRadius: '12px',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: column.color,
                    }} />
                    <h3 style={{
                      fontSize: '0.95rem',
                      fontWeight: '600',
                      margin: 0,
                    }}>
                      {column.label}
                    </h3>
                  </div>
                  <span style={{
                    background: 'var(--bg-input)',
                    color: 'var(--text-secondary)',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    padding: '0.25rem 0.625rem',
                    borderRadius: '12px',
                  }}>
                    {columnTasks.length}
                  </span>
                </div>

                {/* Tasks */}
                <div style={{
                  flex: 1,
                  overflowY: 'auto',
                  padding: '1rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                }}>
                  {columnTasks.map((task) => {
                    const priorityColors: Record<string, string> = {
                      low: 'var(--success)',
                      medium: 'var(--accent)',
                      high: 'var(--warning)',
                      urgent: 'var(--danger)',
                    };

                    // Find the project this task belongs to
                    const taskProject = projects.find(p => p.id === task.projectId);

                    return (
                      <div
                        key={task.id}
                        className="glass-card"
                        style={{
                          background: 'var(--bg-card)',
                          border: '1px solid var(--border)',
                          borderRadius: '8px',
                          padding: '1rem',
                          transition: 'all 0.2s',
                          cursor: 'default',
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.background = 'var(--bg-card-hover)';
                          e.currentTarget.style.borderColor = 'var(--border-hover)';
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.background = 'var(--bg-card)';
                          e.currentTarget.style.borderColor = 'var(--border)';
                        }}
                      >
                        <div style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '0.5rem',
                          marginBottom: '0.75rem',
                        }}>
                          <div style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            background: priorityColors[task.priority],
                            marginTop: '0.5rem',
                            flexShrink: 0,
                          }} />
                          <h4 style={{
                            fontSize: '0.9rem',
                            fontWeight: '500',
                            margin: 0,
                            flex: 1,
                            lineHeight: '1.4',
                          }}>
                            {task.title}
                          </h4>
                        </div>

                        {/* Project badge */}
                        {taskProject && (
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            marginBottom: '0.75rem',
                            padding: '0.375rem 0.625rem',
                            background: 'var(--bg-input)',
                            borderRadius: '6px',
                            border: `1px solid ${taskProject.color}20`,
                          }}>
                            <span style={{ fontSize: '0.875rem' }}>{taskProject.icon}</span>
                            <span style={{
                              fontSize: '0.75rem',
                              fontWeight: '500',
                              color: taskProject.color,
                            }}>
                              {taskProject.name}
                            </span>
                          </div>
                        )}

                        {task.description && (
                          <p style={{
                            fontSize: '0.8rem',
                            color: 'var(--text-secondary)',
                            margin: '0 0 0.75rem 0',
                            lineHeight: '1.4',
                          }}>
                            {task.description}
                          </p>
                        )}

                        {task.tags && task.tags.length > 0 && (
                          <div style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '0.375rem',
                            marginBottom: '0.75rem',
                          }}>
                            {task.tags.map((tag, i) => (
                              <span
                                key={i}
                                className="tag-badge"
                                style={{
                                  fontSize: '0.7rem',
                                  padding: '0.125rem 0.5rem',
                                  borderRadius: '4px',
                                  background: 'var(--accent-muted)',
                                  color: 'var(--accent)',
                                }}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          paddingTop: '0.75rem',
                          borderTop: '1px solid var(--border)',
                        }}>
                          {task.dueDate ? (
                            <div style={{
                              fontSize: '0.75rem',
                              color: 'var(--text-secondary)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.375rem',
                            }}>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                <line x1="16" y1="2" x2="16" y2="6" />
                                <line x1="8" y1="2" x2="8" y2="6" />
                                <line x1="3" y1="10" x2="21" y2="10" />
                              </svg>
                              {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </div>
                          ) : (
                            <div />
                          )}

                          <div style={{ display: 'flex', gap: '0.25rem' }}>
                            <button
                              onClick={() => handleMoveTask(task, 'left')}
                              disabled={column.status === 'todo'}
                              style={{
                                background: 'var(--bg-input)',
                                border: '1px solid var(--border)',
                                borderRadius: '4px',
                                padding: '0.25rem',
                                cursor: column.status === 'todo' ? 'not-allowed' : 'pointer',
                                color: 'var(--text-secondary)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                opacity: column.status === 'todo' ? 0.3 : 1,
                                transition: 'all 0.2s',
                              }}
                              onMouseOver={(e) => {
                                if (column.status !== 'todo') {
                                  e.currentTarget.style.background = 'var(--bg-card-hover)';
                                  e.currentTarget.style.borderColor = 'var(--border-hover)';
                                }
                              }}
                              onMouseOut={(e) => {
                                e.currentTarget.style.background = 'var(--bg-input)';
                                e.currentTarget.style.borderColor = 'var(--border)';
                              }}
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M15 18l-6-6 6-6" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleMoveTask(task, 'right')}
                              disabled={column.status === 'done'}
                              style={{
                                background: 'var(--bg-input)',
                                border: '1px solid var(--border)',
                                borderRadius: '4px',
                                padding: '0.25rem',
                                cursor: column.status === 'done' ? 'not-allowed' : 'pointer',
                                color: 'var(--text-secondary)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                opacity: column.status === 'done' ? 0.3 : 1,
                                transition: 'all 0.2s',
                              }}
                              onMouseOver={(e) => {
                                if (column.status !== 'done') {
                                  e.currentTarget.style.background = 'var(--bg-card-hover)';
                                  e.currentTarget.style.borderColor = 'var(--border-hover)';
                                }
                              }}
                              onMouseOut={(e) => {
                                e.currentTarget.style.background = 'var(--bg-input)';
                                e.currentTarget.style.borderColor = 'var(--border)';
                              }}
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M9 18l6-6-6-6" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Per-Project Kanban View */}
      {viewMode === 'kanban' && selectedProject && (
        <div style={{
          display: 'flex',
          gap: '1.5rem',
          overflowX: 'auto',
          paddingBottom: '1rem',
        }}>
          {STATUS_COLUMNS.map((column) => {
            const columnTasks = projectTasks.filter(t => t.status === column.status);

            return (
              <div
                key={column.status}
                style={{
                  minWidth: '320px',
                  flex: '1',
                  background: 'var(--bg-secondary)',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  flexDirection: 'column',
                  maxHeight: 'calc(100vh - 200px)',
                }}
              >
                {/* Column header */}
                <div style={{
                  padding: '1rem 1.25rem',
                  borderBottom: '1px solid var(--border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'var(--bg-card)',
                  borderTopLeftRadius: '12px',
                  borderTopRightRadius: '12px',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: column.color,
                    }} />
                    <h3 style={{
                      fontSize: '0.95rem',
                      fontWeight: '600',
                      margin: 0,
                    }}>
                      {column.label}
                    </h3>
                  </div>
                  <span style={{
                    background: 'var(--bg-input)',
                    color: 'var(--text-secondary)',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    padding: '0.25rem 0.625rem',
                    borderRadius: '12px',
                  }}>
                    {columnTasks.length}
                  </span>
                </div>

                {/* Tasks */}
                <div style={{
                  flex: 1,
                  overflowY: 'auto',
                  padding: '1rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                }}>
                  {columnTasks.map((task) => {
                    const priorityColors: Record<string, string> = {
                      low: 'var(--success)',
                      medium: 'var(--accent)',
                      high: 'var(--warning)',
                      urgent: 'var(--danger)',
                    };

                    return (
                      <div
                        key={task.id}
                        className="glass-card"
                        style={{
                          background: 'var(--bg-card)',
                          border: '1px solid var(--border)',
                          borderRadius: '8px',
                          padding: '1rem',
                          transition: 'all 0.2s',
                          cursor: 'default',
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.background = 'var(--bg-card-hover)';
                          e.currentTarget.style.borderColor = 'var(--border-hover)';
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.background = 'var(--bg-card)';
                          e.currentTarget.style.borderColor = 'var(--border)';
                        }}
                      >
                        <div style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '0.5rem',
                          marginBottom: '0.75rem',
                        }}>
                          <div style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            background: priorityColors[task.priority],
                            marginTop: '0.5rem',
                            flexShrink: 0,
                          }} />
                          <h4 style={{
                            fontSize: '0.9rem',
                            fontWeight: '500',
                            margin: 0,
                            flex: 1,
                            lineHeight: '1.4',
                          }}>
                            {task.title}
                          </h4>
                        </div>

                        {task.description && (
                          <p style={{
                            fontSize: '0.8rem',
                            color: 'var(--text-secondary)',
                            margin: '0 0 0.75rem 0',
                            lineHeight: '1.4',
                          }}>
                            {task.description}
                          </p>
                        )}

                        {task.tags && task.tags.length > 0 && (
                          <div style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '0.375rem',
                            marginBottom: '0.75rem',
                          }}>
                            {task.tags.map((tag, i) => (
                              <span
                                key={i}
                                className="tag-badge"
                                style={{
                                  fontSize: '0.7rem',
                                  padding: '0.125rem 0.5rem',
                                  borderRadius: '4px',
                                  background: 'var(--accent-muted)',
                                  color: 'var(--accent)',
                                }}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          paddingTop: '0.75rem',
                          borderTop: '1px solid var(--border)',
                        }}>
                          {task.dueDate ? (
                            <div style={{
                              fontSize: '0.75rem',
                              color: 'var(--text-secondary)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.375rem',
                            }}>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                <line x1="16" y1="2" x2="16" y2="6" />
                                <line x1="8" y1="2" x2="8" y2="6" />
                                <line x1="3" y1="10" x2="21" y2="10" />
                              </svg>
                              {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </div>
                          ) : (
                            <div />
                          )}

                          <div style={{ display: 'flex', gap: '0.25rem' }}>
                            <button
                              onClick={() => handleMoveTask(task, 'left')}
                              disabled={column.status === 'todo'}
                              style={{
                                background: 'var(--bg-input)',
                                border: '1px solid var(--border)',
                                borderRadius: '4px',
                                padding: '0.25rem',
                                cursor: column.status === 'todo' ? 'not-allowed' : 'pointer',
                                color: 'var(--text-secondary)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                opacity: column.status === 'todo' ? 0.3 : 1,
                                transition: 'all 0.2s',
                              }}
                              onMouseOver={(e) => {
                                if (column.status !== 'todo') {
                                  e.currentTarget.style.background = 'var(--bg-card-hover)';
                                  e.currentTarget.style.borderColor = 'var(--border-hover)';
                                }
                              }}
                              onMouseOut={(e) => {
                                e.currentTarget.style.background = 'var(--bg-input)';
                                e.currentTarget.style.borderColor = 'var(--border)';
                              }}
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M15 18l-6-6 6-6" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleMoveTask(task, 'right')}
                              disabled={column.status === 'done'}
                              style={{
                                background: 'var(--bg-input)',
                                border: '1px solid var(--border)',
                                borderRadius: '4px',
                                padding: '0.25rem',
                                cursor: column.status === 'done' ? 'not-allowed' : 'pointer',
                                color: 'var(--text-secondary)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                opacity: column.status === 'done' ? 0.3 : 1,
                                transition: 'all 0.2s',
                              }}
                              onMouseOver={(e) => {
                                if (column.status !== 'done') {
                                  e.currentTarget.style.background = 'var(--bg-card-hover)';
                                  e.currentTarget.style.borderColor = 'var(--border-hover)';
                                }
                              }}
                              onMouseOut={(e) => {
                                e.currentTarget.style.background = 'var(--bg-input)';
                                e.currentTarget.style.borderColor = 'var(--border)';
                              }}
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M9 18l6-6-6-6" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Add task button */}
                <div style={{ padding: '1rem' }}>
                  <button
                    onClick={() => handleOpenTaskModal(column.status)}
                    style={{
                      width: '100%',
                      background: 'var(--bg-card)',
                      border: '1px dashed var(--border)',
                      borderRadius: '8px',
                      padding: '0.75rem',
                      cursor: 'pointer',
                      color: 'var(--text-secondary)',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      transition: 'all 0.2s',
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.background = 'var(--bg-card-hover)';
                      e.currentTarget.style.borderColor = 'var(--border-hover)';
                      e.currentTarget.style.color = 'var(--text-primary)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.background = 'var(--bg-card)';
                      e.currentTarget.style.borderColor = 'var(--border)';
                      e.currentTarget.style.color = 'var(--text-secondary)';
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                    Add Task
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Project Modal */}
      <Modal
        open={showProjectModal}
        onClose={() => setShowProjectModal(false)}
        title={editingProject ? 'Edit Project' : 'New Project'}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '500',
              marginBottom: '0.5rem',
              color: 'var(--text-secondary)',
            }}>
              Project Name
            </label>
            <input
              type="text"
              value={projectForm.name}
              onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
              placeholder="Enter project name"
              style={{
                width: '100%',
                background: 'var(--bg-input)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                padding: '0.75rem',
                color: 'var(--text-primary)',
                fontSize: '0.9rem',
                outline: 'none',
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = 'var(--accent)'}
              onBlur={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
            />
          </div>

          <div>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '500',
              marginBottom: '0.5rem',
              color: 'var(--text-secondary)',
            }}>
              Description
            </label>
            <textarea
              value={projectForm.description}
              onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
              placeholder="Brief project description"
              rows={3}
              style={{
                width: '100%',
                background: 'var(--bg-input)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                padding: '0.75rem',
                color: 'var(--text-primary)',
                fontSize: '0.9rem',
                outline: 'none',
                resize: 'vertical',
                fontFamily: 'inherit',
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = 'var(--accent)'}
              onBlur={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
            />
          </div>

          <div>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '500',
              marginBottom: '0.5rem',
              color: 'var(--text-secondary)',
            }}>
              Icon
            </label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(6, 1fr)',
              gap: '0.5rem',
            }}>
              {EMOJI_OPTIONS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => setProjectForm({ ...projectForm, icon: emoji })}
                  style={{
                    background: projectForm.icon === emoji ? 'var(--accent-muted)' : 'var(--bg-input)',
                    border: `2px solid ${projectForm.icon === emoji ? 'var(--accent)' : 'var(--border)'}`,
                    borderRadius: '8px',
                    padding: '0.75rem',
                    fontSize: '1.5rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  onMouseOver={(e) => {
                    if (projectForm.icon !== emoji) {
                      e.currentTarget.style.background = 'var(--bg-card-hover)';
                      e.currentTarget.style.borderColor = 'var(--border-hover)';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (projectForm.icon !== emoji) {
                      e.currentTarget.style.background = 'var(--bg-input)';
                      e.currentTarget.style.borderColor = 'var(--border)';
                    }
                  }}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '500',
              marginBottom: '0.5rem',
              color: 'var(--text-secondary)',
            }}>
              Color
            </label>
            <div style={{
              display: 'flex',
              gap: '0.75rem',
              flexWrap: 'wrap',
            }}>
              {COLOR_OPTIONS.map((color) => (
                <button
                  key={color}
                  onClick={() => setProjectForm({ ...projectForm, color })}
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '8px',
                    background: color,
                    border: `3px solid ${projectForm.color === color ? 'white' : 'transparent'}`,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    boxShadow: projectForm.color === color ? '0 0 0 2px var(--accent)' : 'none',
                  }}
                  onMouseOver={(e) => {
                    if (projectForm.color !== color) {
                      e.currentTarget.style.transform = 'scale(1.1)';
                    }
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                />
              ))}
            </div>
          </div>

          <div>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '500',
              marginBottom: '0.5rem',
              color: 'var(--text-secondary)',
            }}>
              Status
            </label>
            <select
              value={projectForm.status}
              onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value as Project['status'] })}
              style={{
                width: '100%',
                background: 'var(--bg-input)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                padding: '0.75rem',
                color: 'var(--text-primary)',
                fontSize: '0.9rem',
                outline: 'none',
                cursor: 'pointer',
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = 'var(--accent)'}
              onBlur={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
            >
              <option value="active">Active</option>
              <option value="on_hold">On Hold</option>
              <option value="completed">Completed</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {/* Delete button (only when editing) */}
          {editingProject && (
            <button
              onClick={() => {
                if (confirm(`Delete "${editingProject.name}"? This will unlink all tasks from this project.`)) {
                  deleteProject(editingProject.id);
                  setShowProjectModal(false);
                }
              }}
              style={{
                width: '100%',
                background: 'transparent',
                border: '1px solid var(--danger)',
                borderRadius: '8px',
                padding: '0.75rem',
                cursor: 'pointer',
                color: 'var(--danger)',
                fontSize: '0.9rem',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                transition: 'all 0.2s',
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = 'var(--danger)';
                e.currentTarget.style.color = 'white';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = 'var(--danger)';
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Delete Project
            </button>
          )}

          <div style={{
            display: 'flex',
            gap: '0.75rem',
            marginTop: editingProject ? '0' : '0.5rem',
          }}>
            <button
              onClick={() => setShowProjectModal(false)}
              style={{
                flex: 1,
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                padding: '0.75rem',
                cursor: 'pointer',
                color: 'var(--text-primary)',
                fontSize: '0.9rem',
                fontWeight: '600',
                transition: 'all 0.2s',
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = 'var(--bg-card-hover)';
                e.currentTarget.style.borderColor = 'var(--border-hover)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = 'var(--bg-card)';
                e.currentTarget.style.borderColor = 'var(--border)';
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSaveProject}
              disabled={!projectForm.name.trim()}
              style={{
                flex: 1,
                background: projectForm.name.trim() ? 'var(--accent)' : 'var(--bg-card)',
                border: 'none',
                borderRadius: '8px',
                padding: '0.75rem',
                cursor: projectForm.name.trim() ? 'pointer' : 'not-allowed',
                color: 'white',
                fontSize: '0.9rem',
                fontWeight: '600',
                opacity: projectForm.name.trim() ? 1 : 0.5,
                transition: 'all 0.2s',
              }}
              onMouseOver={(e) => {
                if (projectForm.name.trim()) {
                  e.currentTarget.style.background = 'var(--accent-hover)';
                }
              }}
              onMouseOut={(e) => {
                if (projectForm.name.trim()) {
                  e.currentTarget.style.background = 'var(--accent)';
                }
              }}
            >
              {editingProject ? 'Update' : 'Create'} Project
            </button>
          </div>
        </div>
      </Modal>

      {/* Task Modal */}
      <Modal
        open={showTaskModal}
        onClose={() => setShowTaskModal(false)}
        title={`Add Task to ${selectedProject?.name}`}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '500',
              marginBottom: '0.5rem',
              color: 'var(--text-secondary)',
            }}>
              Task Title
            </label>
            <input
              type="text"
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              placeholder="Enter task title"
              style={{
                width: '100%',
                background: 'var(--bg-input)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                padding: '0.75rem',
                color: 'var(--text-primary)',
                fontSize: '0.9rem',
                outline: 'none',
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = 'var(--accent)'}
              onBlur={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
            />
          </div>

          <div>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '500',
              marginBottom: '0.5rem',
              color: 'var(--text-secondary)',
            }}>
              Description
            </label>
            <textarea
              value={taskForm.description}
              onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
              placeholder="Task details"
              rows={3}
              style={{
                width: '100%',
                background: 'var(--bg-input)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                padding: '0.75rem',
                color: 'var(--text-primary)',
                fontSize: '0.9rem',
                outline: 'none',
                resize: 'vertical',
                fontFamily: 'inherit',
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = 'var(--accent)'}
              onBlur={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
            />
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '1rem',
          }}>
            <div>
              <label style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                marginBottom: '0.5rem',
                color: 'var(--text-secondary)',
              }}>
                Priority
              </label>
              <select
                value={taskForm.priority}
                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value as 'low' | 'medium' | 'high' })}
                style={{
                  width: '100%',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  padding: '0.75rem',
                  color: 'var(--text-primary)',
                  fontSize: '0.9rem',
                  outline: 'none',
                  cursor: 'pointer',
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = 'var(--accent)'}
                onBlur={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                marginBottom: '0.5rem',
                color: 'var(--text-secondary)',
              }}>
                Due Date
              </label>
              <input
                type="date"
                value={taskForm.dueDate}
                onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                style={{
                  width: '100%',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  padding: '0.75rem',
                  color: 'var(--text-primary)',
                  fontSize: '0.9rem',
                  outline: 'none',
                  cursor: 'pointer',
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = 'var(--accent)'}
                onBlur={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
              />
            </div>
          </div>

          <div>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '500',
              marginBottom: '0.5rem',
              color: 'var(--text-secondary)',
            }}>
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={taskForm.tags}
              onChange={(e) => setTaskForm({ ...taskForm, tags: e.target.value })}
              placeholder="frontend, bug, urgent"
              style={{
                width: '100%',
                background: 'var(--bg-input)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                padding: '0.75rem',
                color: 'var(--text-primary)',
                fontSize: '0.9rem',
                outline: 'none',
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = 'var(--accent)'}
              onBlur={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
            />
          </div>

          <div style={{
            display: 'flex',
            gap: '0.75rem',
            marginTop: '0.5rem',
          }}>
            <button
              onClick={() => setShowTaskModal(false)}
              style={{
                flex: 1,
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                padding: '0.75rem',
                cursor: 'pointer',
                color: 'var(--text-primary)',
                fontSize: '0.9rem',
                fontWeight: '600',
                transition: 'all 0.2s',
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = 'var(--bg-card-hover)';
                e.currentTarget.style.borderColor = 'var(--border-hover)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = 'var(--bg-card)';
                e.currentTarget.style.borderColor = 'var(--border)';
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSaveTask}
              disabled={!taskForm.title.trim()}
              style={{
                flex: 1,
                background: taskForm.title.trim() ? 'var(--accent)' : 'var(--bg-card)',
                border: 'none',
                borderRadius: '8px',
                padding: '0.75rem',
                cursor: taskForm.title.trim() ? 'pointer' : 'not-allowed',
                color: 'white',
                fontSize: '0.9rem',
                fontWeight: '600',
                opacity: taskForm.title.trim() ? 1 : 0.5,
                transition: 'all 0.2s',
              }}
              onMouseOver={(e) => {
                if (taskForm.title.trim()) {
                  e.currentTarget.style.background = 'var(--accent-hover)';
                }
              }}
              onMouseOut={(e) => {
                if (taskForm.title.trim()) {
                  e.currentTarget.style.background = 'var(--accent)';
                }
              }}
            >
              Add Task
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
