'use client';

import { useState, useMemo } from 'react';
import {
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  format,
  addMonths,
  subMonths,
  isToday,
  isSameMonth,
  isSameDay,
  startOfWeek,
  endOfWeek,
  parseISO,
} from 'date-fns';
import { useAppState } from '@/lib/useAppState';
import { CalendarEvent, Task } from '@/lib/types';
import Modal from '@/components/Modal';

const PRESET_COLORS = [
  '#6366f1', // accent
  '#10b981', // success
  '#f59e0b', // warning
  '#ef4444', // danger
  '#06b6d4', // info
  '#8b5cf6', // purple
];

export default function CalendarPage() {
  const {
    tasks,
    projects,
    events,
    loaded,
    addEvent,
    updateEvent,
    deleteEvent,
  } = useAppState();

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);

  // Form state
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formStartTime, setFormStartTime] = useState('');
  const [formEndTime, setFormEndTime] = useState('');
  const [formColor, setFormColor] = useState(PRESET_COLORS[0]);
  const [formProjectId, setFormProjectId] = useState('');

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calendarStart = startOfWeek(monthStart);
    const calendarEnd = endOfWeek(monthEnd);
    return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  }, [currentMonth]);

  // Group events and tasks by date
  const itemsByDate = useMemo(() => {
    const map = new Map<string, { events: CalendarEvent[]; tasks: Task[] }>();

    events.forEach((event) => {
      const key = event.date;
      if (!map.has(key)) {
        map.set(key, { events: [], tasks: [] });
      }
      map.get(key)!.events.push(event);
    });

    tasks.forEach((task) => {
      if (task.dueDate) {
        try {
          const key = format(parseISO(task.dueDate), 'yyyy-MM-dd');
          if (!map.has(key)) {
            map.set(key, { events: [], tasks: [] });
          }
          map.get(key)!.tasks.push(task);
        } catch {
          // Invalid date, skip
        }
      }
    });

    // Sort events by time
    map.forEach((value) => {
      value.events.sort((a, b) => {
        if (!a.time && !b.time) return 0;
        if (!a.time) return 1;
        if (!b.time) return -1;
        return a.time.localeCompare(b.time);
      });
    });

    return map;
  }, [events, tasks]);

  const handlePrevMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const handleToday = () => {
    setCurrentMonth(new Date());
  };

  const handleDayClick = (day: Date) => {
    setSelectedDate(day);
  };

  const handleAddEvent = (date?: Date) => {
    setEditingEvent(null);
    setFormTitle('');
    setFormDescription('');
    setFormDate(date ? format(date, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'));
    setFormStartTime('');
    setFormEndTime('');
    setFormColor(PRESET_COLORS[0]);
    setFormProjectId('');
    setShowEventModal(true);
  };

  const handleEditEvent = (event: CalendarEvent) => {
    setEditingEvent(event);
    setFormTitle(event.title);
    setFormDescription(event.description || '');
    setFormDate(event.date);
    setFormStartTime(event.time || '');
    setFormEndTime(event.endTime || '');
    setFormColor(event.color);
    setFormProjectId(event.projectId || '');
    setShowEventModal(true);
  };

  const handleSaveEvent = () => {
    if (!formTitle.trim() || !formDate) return;

    const eventData: Omit<CalendarEvent, 'id'> = {
      title: formTitle.trim(),
      description: formDescription.trim() || '',
      date: formDate,
      time: formStartTime || null,
      endTime: formEndTime || null,
      color: formColor,
      taskId: null,
      projectId: formProjectId || null,
    };

    if (editingEvent) {
      updateEvent(editingEvent.id, eventData);
    } else {
      addEvent(eventData);
    }

    setShowEventModal(false);
  };

  const handleDeleteEvent = (eventId: string) => {
    if (confirm('Delete this event?')) {
      deleteEvent(eventId);
      setShowEventModal(false);
    }
  };

  const selectedDateItems = useMemo(() => {
    if (!selectedDate) return null;
    const key = format(selectedDate, 'yyyy-MM-dd');
    return itemsByDate.get(key) || { events: [], tasks: [] };
  }, [selectedDate, itemsByDate]);

  if (!loaded) {
    return (
      <div
        style={{
          background: 'var(--bg-primary)',
          minHeight: '100vh',
          padding: '2rem',
          color: 'var(--text-primary)',
        }}
      >
        <div className="animate-fade-in" style={{ textAlign: 'center', paddingTop: '4rem' }}>
          Loading calendar...
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        background: 'var(--bg-primary)',
        minHeight: '100vh',
        padding: '2rem',
        color: 'var(--text-primary)',
      }}
    >
      <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '2rem',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <h1
            style={{
              fontSize: '2rem',
              fontWeight: '600',
              color: 'var(--text-primary)',
              margin: 0,
            }}
          >
            Calendar
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            {/* Month Navigation */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <button
                onClick={handlePrevMonth}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: '0.5rem',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  padding: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--bg-card-hover)';
                  e.currentTarget.style.borderColor = 'var(--border-hover)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'var(--bg-card)';
                  e.currentTarget.style.borderColor = 'var(--border)';
                }}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M12.5 15L7.5 10L12.5 5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <div
                style={{
                  fontSize: '1.125rem',
                  fontWeight: '500',
                  color: 'var(--text-primary)',
                  minWidth: '160px',
                  textAlign: 'center',
                }}
              >
                {format(currentMonth, 'MMMM yyyy')}
              </div>

              <button
                onClick={handleNextMonth}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: '0.5rem',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  padding: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--bg-card-hover)';
                  e.currentTarget.style.borderColor = 'var(--border-hover)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'var(--bg-card)';
                  e.currentTarget.style.borderColor = 'var(--border)';
                }}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M7.5 5L12.5 10L7.5 15"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>

            {/* Today Button */}
            <button
              onClick={handleToday}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: '0.5rem',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                padding: '0.5rem 1rem',
                fontSize: '0.875rem',
                fontWeight: '500',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--bg-card-hover)';
                e.currentTarget.style.borderColor = 'var(--border-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'var(--bg-card)';
                e.currentTarget.style.borderColor = 'var(--border)';
              }}
            >
              Today
            </button>

            {/* Add Event Button */}
            <button
              onClick={() => handleAddEvent()}
              style={{
                background: 'var(--accent)',
                border: 'none',
                borderRadius: '0.5rem',
                color: 'white',
                cursor: 'pointer',
                padding: '0.5rem 1rem',
                fontSize: '0.875rem',
                fontWeight: '500',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--accent-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'var(--accent)';
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M8 3.33334V12.6667M3.33333 8H12.6667"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              Add Event
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div
          className="glass-card"
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '1rem',
            padding: '1.5rem',
          }}
        >
          {/* Day Headers */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: '0.5rem',
              marginBottom: '0.5rem',
            }}
          >
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div
                key={day}
                style={{
                  fontSize: '0.875rem',
                  fontWeight: '600',
                  color: 'var(--text-secondary)',
                  textAlign: 'center',
                  padding: '0.5rem',
                }}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Day Cells */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: '0.5rem',
            }}
          >
            {calendarDays.map((day) => {
              const dateKey = format(day, 'yyyy-MM-dd');
              const items = itemsByDate.get(dateKey);
              const dayEvents = items?.events || [];
              const dayTasks = items?.tasks || [];
              const totalItems = dayEvents.length + dayTasks.length;
              const displayItems = [...dayEvents.slice(0, 3), ...dayTasks.slice(0, 3 - dayEvents.length)];
              const remainingCount = totalItems - displayItems.length;
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const isTodayDate = isToday(day);
              const isSelected = selectedDate && isSameDay(day, selectedDate);

              return (
                <div
                  key={day.toISOString()}
                  onClick={() => handleDayClick(day)}
                  style={{
                    background: isSelected
                      ? 'var(--accent-muted)'
                      : 'var(--bg-secondary)',
                    border: isTodayDate
                      ? '2px solid var(--accent)'
                      : '1px solid var(--border)',
                    borderRadius: '0.75rem',
                    padding: '0.75rem',
                    minHeight: '120px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    opacity: isCurrentMonth ? 1 : 0.4,
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = 'var(--bg-card-hover)';
                      e.currentTarget.style.borderColor = 'var(--border-hover)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = 'var(--bg-secondary)';
                      e.currentTarget.style.borderColor = isTodayDate
                        ? 'var(--accent)'
                        : 'var(--border)';
                    }
                  }}
                >
                  {/* Day Number */}
                  <div
                    style={{
                      fontSize: '0.875rem',
                      fontWeight: isTodayDate ? '700' : '500',
                      color: isTodayDate
                        ? 'var(--accent)'
                        : isCurrentMonth
                        ? 'var(--text-primary)'
                        : 'var(--text-muted)',
                      marginBottom: '0.5rem',
                    }}
                  >
                    {format(day, 'd')}
                  </div>

                  {/* Events and Tasks */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
                    {displayItems.map((item, idx) => {
                      const isEvent = 'color' in item;
                      const isTask = 'status' in item;

                      if (isEvent) {
                        const event = item as CalendarEvent;
                        return (
                          <div
                            key={`event-${event.id}-${idx}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditEvent(event);
                            }}
                            style={{
                              background: event.color + '20',
                              borderLeft: `3px solid ${event.color}`,
                              borderRadius: '0.25rem',
                              padding: '0.25rem 0.5rem',
                              fontSize: '0.75rem',
                              color: 'var(--text-primary)',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              transition: 'all 0.2s',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = event.color + '40';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = event.color + '20';
                            }}
                          >
                            {event.time ? `${event.time} ` : ''}
                            {event.title}
                          </div>
                        );
                      }

                      if (isTask) {
                        const task = item as Task;
                        return (
                          <div
                            key={`task-${task.id}-${idx}`}
                            style={{
                              background: 'transparent',
                              border: '1px dashed var(--border-hover)',
                              borderRadius: '0.25rem',
                              padding: '0.25rem 0.5rem',
                              fontSize: '0.75rem',
                              color: 'var(--text-secondary)',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                            }}
                          >
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                              <circle cx="6" cy="6" r="4" stroke="currentColor" strokeWidth="1.5" />
                            </svg>
                            {task.title}
                          </div>
                        );
                      }

                      return null;
                    })}

                    {remainingCount > 0 && (
                      <div
                        style={{
                          fontSize: '0.75rem',
                          color: 'var(--text-muted)',
                          fontWeight: '500',
                          marginTop: '0.25rem',
                        }}
                      >
                        +{remainingCount} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Day Detail Panel */}
      {selectedDate && (
        <Modal
          open={!!selectedDate}
          onClose={() => setSelectedDate(null)}
          title={format(selectedDate, 'EEEE, MMMM d, yyyy')}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Events Section */}
            {selectedDateItems && selectedDateItems.events.length > 0 && (
              <div>
                <h3
                  style={{
                    fontSize: '0.875rem',
                    fontWeight: '600',
                    color: 'var(--text-secondary)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    marginBottom: '0.75rem',
                  }}
                >
                  Events
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {selectedDateItems.events.map((event) => (
                    <div
                      key={event.id}
                      onClick={() => handleEditEvent(event)}
                      style={{
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border)',
                        borderLeft: `4px solid ${event.color}`,
                        borderRadius: '0.5rem',
                        padding: '1rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'var(--bg-card-hover)';
                        e.currentTarget.style.borderColor = 'var(--border-hover)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'var(--bg-secondary)';
                        e.currentTarget.style.borderColor = 'var(--border)';
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'start', gap: '0.75rem' }}>
                        <div
                          style={{
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            background: event.color,
                            marginTop: '0.25rem',
                            flexShrink: 0,
                          }}
                        />
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              fontSize: '1rem',
                              fontWeight: '500',
                              color: 'var(--text-primary)',
                              marginBottom: '0.25rem',
                            }}
                          >
                            {event.title}
                          </div>
                          {event.time && (
                            <div
                              style={{
                                fontSize: '0.875rem',
                                color: 'var(--text-secondary)',
                                marginBottom: '0.25rem',
                              }}
                            >
                              {event.time}
                              {event.endTime && ` - ${event.endTime}`}
                            </div>
                          )}
                          {event.description && (
                            <div
                              style={{
                                fontSize: '0.875rem',
                                color: 'var(--text-secondary)',
                                marginTop: '0.5rem',
                              }}
                            >
                              {event.description}
                            </div>
                          )}
                          {event.projectId && (
                            <div
                              style={{
                                fontSize: '0.75rem',
                                color: 'var(--text-muted)',
                                marginTop: '0.5rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.25rem',
                              }}
                            >
                              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                <path
                                  d="M2 4L6 2L10 4M2 4L6 6M2 4V8L6 10M10 4L6 6M10 4V8L6 10M6 6V10"
                                  stroke="currentColor"
                                  strokeWidth="1"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              {projects.find((p) => p.id === event.projectId)?.name || 'Unknown Project'}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tasks Section */}
            {selectedDateItems && selectedDateItems.tasks.length > 0 && (
              <div>
                <h3
                  style={{
                    fontSize: '0.875rem',
                    fontWeight: '600',
                    color: 'var(--text-secondary)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    marginBottom: '0.75rem',
                  }}
                >
                  Tasks Due
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {selectedDateItems.tasks.map((task) => (
                    <div
                      key={task.id}
                      style={{
                        background: 'var(--bg-secondary)',
                        border: '1px dashed var(--border-hover)',
                        borderRadius: '0.5rem',
                        padding: '1rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                      }}
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <circle
                          cx="8"
                          cy="8"
                          r="6"
                          stroke="var(--text-muted)"
                          strokeWidth="1.5"
                        />
                      </svg>
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            fontSize: '0.875rem',
                            fontWeight: '500',
                            color: 'var(--text-primary)',
                          }}
                        >
                          {task.title}
                        </div>
                        <div
                          style={{
                            fontSize: '0.75rem',
                            color: 'var(--text-muted)',
                            marginTop: '0.25rem',
                            textTransform: 'capitalize',
                          }}
                        >
                          {task.status} • {task.priority}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {selectedDateItems &&
              selectedDateItems.events.length === 0 &&
              selectedDateItems.tasks.length === 0 && (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '2rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  No events or tasks for this day
                </div>
              )}

            {/* Add Event Button */}
            <button
              onClick={() => {
                setSelectedDate(null);
                handleAddEvent(selectedDate);
              }}
              style={{
                background: 'var(--accent)',
                border: 'none',
                borderRadius: '0.5rem',
                color: 'white',
                cursor: 'pointer',
                padding: '0.75rem',
                fontSize: '0.875rem',
                fontWeight: '500',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--accent-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'var(--accent)';
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M8 3.33334V12.6667M3.33333 8H12.6667"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              Add Event for This Day
            </button>
          </div>
        </Modal>
      )}

      {/* Add/Edit Event Modal */}
      {showEventModal && (
        <Modal
          open={showEventModal}
          onClose={() => setShowEventModal(false)}
          title={editingEvent ? 'Edit Event' : 'Add Event'}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Title */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  color: 'var(--text-secondary)',
                  marginBottom: '0.5rem',
                }}
              >
                Title *
              </label>
              <input
                type="text"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="Event title"
                style={{
                  width: '100%',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border)',
                  borderRadius: '0.5rem',
                  color: 'var(--text-primary)',
                  padding: '0.75rem',
                  fontSize: '0.875rem',
                  outline: 'none',
                  transition: 'all 0.2s',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = 'var(--accent)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border)';
                }}
              />
            </div>

            {/* Description */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  color: 'var(--text-secondary)',
                  marginBottom: '0.5rem',
                }}
              >
                Description
              </label>
              <textarea
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Event description"
                rows={3}
                style={{
                  width: '100%',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border)',
                  borderRadius: '0.5rem',
                  color: 'var(--text-primary)',
                  padding: '0.75rem',
                  fontSize: '0.875rem',
                  outline: 'none',
                  transition: 'all 0.2s',
                  resize: 'vertical',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = 'var(--accent)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border)';
                }}
              />
            </div>

            {/* Date */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  color: 'var(--text-secondary)',
                  marginBottom: '0.5rem',
                }}
              >
                Date *
              </label>
              <input
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                style={{
                  width: '100%',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border)',
                  borderRadius: '0.5rem',
                  color: 'var(--text-primary)',
                  padding: '0.75rem',
                  fontSize: '0.875rem',
                  outline: 'none',
                  transition: 'all 0.2s',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = 'var(--accent)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border)';
                }}
              />
            </div>

            {/* Time Range */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    color: 'var(--text-secondary)',
                    marginBottom: '0.5rem',
                  }}
                >
                  Start Time
                </label>
                <input
                  type="time"
                  value={formStartTime}
                  onChange={(e) => setFormStartTime(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border)',
                    borderRadius: '0.5rem',
                    color: 'var(--text-primary)',
                    padding: '0.75rem',
                    fontSize: '0.875rem',
                    outline: 'none',
                    transition: 'all 0.2s',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = 'var(--accent)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border)';
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    color: 'var(--text-secondary)',
                    marginBottom: '0.5rem',
                  }}
                >
                  End Time
                </label>
                <input
                  type="time"
                  value={formEndTime}
                  onChange={(e) => setFormEndTime(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border)',
                    borderRadius: '0.5rem',
                    color: 'var(--text-primary)',
                    padding: '0.75rem',
                    fontSize: '0.875rem',
                    outline: 'none',
                    transition: 'all 0.2s',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = 'var(--accent)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border)';
                  }}
                />
              </div>
            </div>

            {/* Color Picker */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  color: 'var(--text-secondary)',
                  marginBottom: '0.5rem',
                }}
              >
                Color
              </label>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                {PRESET_COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => setFormColor(color)}
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      background: color,
                      border: formColor === color ? '3px solid var(--text-primary)' : '2px solid transparent',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      boxShadow: formColor === color ? '0 0 0 2px var(--bg-card)' : 'none',
                    }}
                    onMouseEnter={(e) => {
                      if (formColor !== color) {
                        e.currentTarget.style.transform = 'scale(1.1)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Project */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  color: 'var(--text-secondary)',
                  marginBottom: '0.5rem',
                }}
              >
                Project
              </label>
              <select
                value={formProjectId}
                onChange={(e) => setFormProjectId(e.target.value)}
                style={{
                  width: '100%',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border)',
                  borderRadius: '0.5rem',
                  color: 'var(--text-primary)',
                  padding: '0.75rem',
                  fontSize: '0.875rem',
                  outline: 'none',
                  transition: 'all 0.2s',
                  cursor: 'pointer',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = 'var(--accent)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border)';
                }}
              >
                <option value="">None</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button
                onClick={handleSaveEvent}
                disabled={!formTitle.trim() || !formDate}
                style={{
                  flex: 1,
                  background: formTitle.trim() && formDate ? 'var(--accent)' : 'var(--bg-input)',
                  border: 'none',
                  borderRadius: '0.5rem',
                  color: formTitle.trim() && formDate ? 'white' : 'var(--text-muted)',
                  cursor: formTitle.trim() && formDate ? 'pointer' : 'not-allowed',
                  padding: '0.75rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  if (formTitle.trim() && formDate) {
                    e.currentTarget.style.background = 'var(--accent-hover)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (formTitle.trim() && formDate) {
                    e.currentTarget.style.background = 'var(--accent)';
                  }
                }}
              >
                {editingEvent ? 'Update Event' : 'Create Event'}
              </button>

              {editingEvent && (
                <button
                  onClick={() => handleDeleteEvent(editingEvent.id)}
                  style={{
                    background: 'transparent',
                    border: '1px solid var(--danger)',
                    borderRadius: '0.5rem',
                    color: 'var(--danger)',
                    cursor: 'pointer',
                    padding: '0.75rem',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'var(--danger)';
                    e.currentTarget.style.color = 'white';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'var(--danger)';
                  }}
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
