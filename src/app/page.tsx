'use client';

import { useAppState } from '@/lib/useAppState';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';

export default function Dashboard() {
  const { tasks, projects, events, loaded } = useAppState();
  const router = useRouter();

  // Hero stats — all derived from task/project/event state
  const heroStats = useMemo(() => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'done').length;
    const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;
    const activeProjects = projects.filter(p => p.status === 'active').length;
    const now = new Date();
    const in7days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const upcomingCount = events.filter(e => {
      const d = new Date(e.date);
      return d >= now && d <= in7days;
    }).length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return { totalTasks, completedTasks, inProgressTasks, activeProjects, upcomingCount, completionRate };
  }, [tasks, projects, events]);

  // Task status breakdown (for the horizontal bar)
  const statusBreakdown = useMemo(() => {
    const todo = tasks.filter(t => t.status === 'todo').length;
    const inProgress = tasks.filter(t => t.status === 'in_progress').length;
    const done = tasks.filter(t => t.status === 'done').length;
    return { todo, inProgress, done };
  }, [tasks]);

  // Recent activity: recently completed or updated tasks
  const recentActivity = useMemo(() => {
    return [...tasks]
      .filter(t => t.status === 'done' && t.completedAt)
      .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime())
      .slice(0, 8)
      .map(t => ({
        id: t.id,
        label: t.title,
        detail: 'Task completed',
        time: t.completedAt!,
      }));
  }, [tasks]);

  // Project stats (top 4 with progress)
  const projectStats = useMemo(() => {
    return projects.slice(0, 4).map(project => {
      const projectTasks = tasks.filter(t => t.projectId === project.id);
      const completedTasks = projectTasks.filter(t => t.status === 'done').length;
      const progress = projectTasks.length > 0
        ? Math.round((completedTasks / projectTasks.length) * 100)
        : 0;

      return { ...project, taskCount: projectTasks.length, progress };
    });
  }, [projects, tasks]);

  // Upcoming events (next 5)
  const upcomingEvents = useMemo(() => {
    const now = new Date();
    return [...events]
      .filter(e => new Date(e.date) >= now)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 5);
  }, [events]);

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const currentTime = new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  const formatTimeAgo = (dateStr: string) => {
    const now = new Date();
    const date = new Date(dateStr);
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  if (!loaded) {
    return (
      <div className="space-y-8">
        <div className="space-y-2">
          <div className="skeleton-pulse h-10 w-64"></div>
          <div className="skeleton-pulse h-6 w-48"></div>
        </div>
        <div className="grid grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="skeleton-pulse h-32"></div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-6">
          <div className="skeleton-pulse h-96"></div>
          <div className="skeleton-pulse h-96"></div>
        </div>
      </div>
    );
  }

  const totalForBar = Math.max(statusBreakdown.todo + statusBreakdown.inProgress + statusBreakdown.done, 1);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold gradient-text">
          Command Center
        </h1>
        <div className="flex items-center gap-3">
          <p style={{ color: 'var(--text-secondary)' }} className="text-lg">
            {currentDate}
          </p>
          <span style={{ color: 'var(--text-muted)' }}>|</span>
          <p style={{ color: 'var(--text-muted)' }} className="text-lg">
            {currentTime}
          </p>
        </div>
        <div className="gradient-divider" style={{ maxWidth: '400px', marginTop: '0.75rem' }} />
      </div>

      {/* Row 1: Hero Stats */}
      <div className="grid grid-cols-4 gap-6">
        {/* Total Tasks */}
        <div
          className="branded-card stat-card-accent p-6 space-y-3 cursor-pointer"
          onClick={() => router.push('/tasks')}
        >
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'var(--accent-muted)' }}>
              <svg className="w-6 h-6" style={{ color: 'var(--accent)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)' }} className="text-sm">Total Tasks</p>
            <p style={{ color: 'var(--text-primary)' }} className="text-3xl font-bold mt-1">{heroStats.totalTasks}</p>
          </div>
        </div>

        {/* Completed Tasks */}
        <div
          className="branded-card stat-card-mint p-6 space-y-3 cursor-pointer"
          onClick={() => router.push('/tasks')}
        >
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(6, 214, 160, 0.15)' }}>
              <svg className="w-6 h-6" style={{ color: '#06d6a0' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)' }} className="text-sm">Completed</p>
            <div className="flex items-baseline gap-2">
              <p style={{ color: 'var(--text-primary)' }} className="text-3xl font-bold mt-1">{heroStats.completedTasks}</p>
              <p style={{ color: '#06d6a0' }} className="text-sm font-medium">{heroStats.completionRate}%</p>
            </div>
          </div>
        </div>

        {/* Active Projects */}
        <div
          className="branded-card stat-card-teal p-6 space-y-3 cursor-pointer"
          onClick={() => router.push('/projects')}
        >
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(8, 145, 178, 0.15)' }}>
              <svg className="w-6 h-6" style={{ color: '#0891b2' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
              </svg>
            </div>
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)' }} className="text-sm">Active Projects</p>
            <p style={{ color: 'var(--text-primary)' }} className="text-3xl font-bold mt-1">{heroStats.activeProjects}</p>
          </div>
        </div>

        {/* Upcoming Events (next 7 days) */}
        <div
          className="branded-card stat-card-info p-6 space-y-3 cursor-pointer"
          onClick={() => router.push('/calendar')}
        >
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'var(--info-muted)' }}>
              <svg className="w-6 h-6" style={{ color: 'var(--info)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)' }} className="text-sm">Upcoming (7 days)</p>
            <p style={{ color: 'var(--text-primary)' }} className="text-3xl font-bold mt-1">{heroStats.upcomingCount}</p>
          </div>
        </div>
      </div>

      {/* Row 2: Task Status Breakdown + Recent Activity */}
      <div className="grid grid-cols-2 gap-6">
        {/* Task Status Breakdown */}
        <div className="glass-card p-6 space-y-4">
          <h2 style={{ color: 'var(--text-primary)' }} className="text-xl font-bold">Task Status</h2>

          {/* Status bar */}
          <div className="w-full h-8 rounded-lg overflow-hidden flex" style={{ backgroundColor: 'var(--bg-secondary)' }}>
            {statusBreakdown.todo > 0 && (
              <div
                className="h-full flex items-center justify-center text-xs font-semibold cursor-pointer"
                style={{
                  width: `${(statusBreakdown.todo / totalForBar) * 100}%`,
                  backgroundColor: 'var(--warning)',
                  color: '#000',
                  minWidth: '40px',
                }}
                onClick={() => router.push('/tasks')}
              >
                {statusBreakdown.todo}
              </div>
            )}
            {statusBreakdown.inProgress > 0 && (
              <div
                className="h-full flex items-center justify-center text-xs font-semibold cursor-pointer"
                style={{
                  width: `${(statusBreakdown.inProgress / totalForBar) * 100}%`,
                  backgroundColor: 'var(--accent)',
                  color: '#fff',
                  minWidth: '40px',
                }}
                onClick={() => router.push('/tasks')}
              >
                {statusBreakdown.inProgress}
              </div>
            )}
            {statusBreakdown.done > 0 && (
              <div
                className="h-full flex items-center justify-center text-xs font-semibold cursor-pointer"
                style={{
                  width: `${(statusBreakdown.done / totalForBar) * 100}%`,
                  backgroundColor: 'var(--success)',
                  color: '#fff',
                  minWidth: '40px',
                }}
                onClick={() => router.push('/tasks')}
              >
                {statusBreakdown.done}
              </div>
            )}
          </div>

          {/* Legend */}
          <div className="flex gap-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--warning)' }} />
              <span style={{ color: 'var(--text-secondary)' }} className="text-sm">Todo ({statusBreakdown.todo})</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
              <span style={{ color: 'var(--text-secondary)' }} className="text-sm">In Progress ({statusBreakdown.inProgress})</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--success)' }} />
              <span style={{ color: 'var(--text-secondary)' }} className="text-sm">Done ({statusBreakdown.done})</span>
            </div>
          </div>

          {/* Recent todo list */}
          <div className="space-y-2 mt-2">
            {tasks
              .filter(t => t.status !== 'done')
              .sort((a, b) => {
                const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
                return priorityOrder[a.priority] - priorityOrder[b.priority];
              })
              .slice(0, 5)
              .map(task => (
                <div
                  key={task.id}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-[var(--bg-card-hover)] transition-colors cursor-pointer"
                  onClick={() => router.push('/tasks')}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{
                        backgroundColor: task.status === 'in_progress' ? 'var(--accent)' : 'var(--warning)',
                      }}
                    />
                    <span style={{ color: 'var(--text-primary)' }} className="text-sm font-medium truncate">{task.title}</span>
                  </div>
                  <span
                    className="text-xs px-2 py-1 rounded flex-shrink-0 ml-2"
                    style={{
                      backgroundColor:
                        task.priority === 'urgent' ? 'rgba(239, 68, 68, 0.15)' :
                        task.priority === 'high' ? 'var(--warning-muted)' :
                        'var(--bg-secondary)',
                      color:
                        task.priority === 'urgent' ? 'rgb(239, 68, 68)' :
                        task.priority === 'high' ? 'var(--warning)' :
                        'var(--text-secondary)',
                    }}
                  >
                    {task.priority}
                  </span>
                </div>
              ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="glass-card p-6 space-y-4">
          <h2 style={{ color: 'var(--text-primary)' }} className="text-xl font-bold">Recent Activity</h2>

          <div className="space-y-3">
            {recentActivity.length === 0 ? (
              <div className="text-center py-8">
                <p style={{ color: 'var(--text-muted)' }}>No completed tasks yet</p>
              </div>
            ) : (
              recentActivity.map(item => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 p-3 rounded-lg hover:bg-[var(--bg-card-hover)] transition-colors cursor-pointer"
                  onClick={() => router.push('/tasks')}
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ backgroundColor: 'var(--success-muted)' }}
                  >
                    <svg className="w-4 h-4" style={{ color: 'var(--success)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 style={{ color: 'var(--text-primary)' }} className="font-medium text-sm truncate">
                      {item.label}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span style={{ color: 'var(--text-secondary)' }} className="text-xs">{item.detail}</span>
                      <span style={{ color: 'var(--text-muted)' }} className="text-xs">{formatTimeAgo(item.time)}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Row 3: Projects + Upcoming Events */}
      <div className="grid grid-cols-2 gap-6">
        {/* Active Projects */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 style={{ color: 'var(--text-primary)' }} className="text-xl font-bold">Active Projects</h2>
            <span style={{ color: 'var(--text-secondary)' }} className="text-sm">{projects.length} total</span>
          </div>

          <div className="space-y-3">
            {projectStats.length === 0 ? (
              <div className="glass-card p-8 text-center">
                <p style={{ color: 'var(--text-muted)' }}>No projects yet</p>
              </div>
            ) : (
              projectStats.map(project => (
                <div
                  key={project.id}
                  className="branded-card p-5 cursor-pointer"
                  onClick={() => router.push(`/projects?id=${project.id}`)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="text-2xl w-10 h-10 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${project.color}20`, color: project.color }}
                      >
                        {project.icon}
                      </div>
                      <div>
                        <h3 style={{ color: 'var(--text-primary)' }} className="font-semibold">
                          {project.name}
                        </h3>
                        <p style={{ color: 'var(--text-secondary)' }} className="text-sm mt-0.5">
                          {project.taskCount} {project.taskCount === 1 ? 'task' : 'tasks'}
                        </p>
                      </div>
                    </div>
                    <span
                      className="text-sm font-medium px-2 py-1 rounded"
                      style={{ backgroundColor: `${project.color}20`, color: project.color }}
                    >
                      {project.progress}%
                    </span>
                  </div>

                  <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-secondary)' }}>
                    <div
                      className="h-full transition-all duration-500 rounded-full"
                      style={{ width: `${project.progress}%`, backgroundColor: project.color }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 style={{ color: 'var(--text-primary)' }} className="text-xl font-bold">Upcoming Events</h2>
            <span style={{ color: 'var(--text-secondary)' }} className="text-sm">{upcomingEvents.length} scheduled</span>
          </div>

          <div className="space-y-3">
            {upcomingEvents.length === 0 ? (
              <div className="text-center py-8">
                <p style={{ color: 'var(--text-muted)' }}>No upcoming events</p>
              </div>
            ) : (
              upcomingEvents.map(event => {
                const eventDate = new Date(event.date);
                const isToday = eventDate.toDateString() === new Date().toDateString();

                return (
                  <div
                    key={event.id}
                    className="flex items-start gap-3 p-3 rounded-lg hover:bg-[var(--bg-card-hover)] transition-colors cursor-pointer"
                    onClick={() => router.push(`/calendar?date=${event.date}`)}
                  >
                    <div
                      className="w-2 h-2 rounded-full mt-2 flex-shrink-0"
                      style={{ backgroundColor: event.color }}
                    />

                    <div className="flex-1 min-w-0">
                      <h3 style={{ color: 'var(--text-primary)' }} className="font-medium truncate">
                        {event.title}
                      </h3>
                      <div className="flex items-center gap-2 mt-1 text-sm">
                        <span style={{ color: isToday ? 'var(--warning)' : 'var(--text-secondary)' }}>
                          {isToday ? 'Today' : eventDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        {event.time && (
                          <>
                            <span style={{ color: 'var(--text-muted)' }}>-</span>
                            <span style={{ color: 'var(--text-secondary)' }}>
                              {event.time}
                              {event.endTime && ` - ${event.endTime}`}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
