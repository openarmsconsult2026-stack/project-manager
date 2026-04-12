'use client';

import { useAppState } from '@/lib/useAppState';
import { useState, useRef, useEffect } from 'react';

export default function SettingsPage() {
  const { tasks, projects, events, loaded } = useAppState();
  const [name, setName] = useState('Demo User');
  const [email, setEmail] = useState('demo@example.com');
  const [accentColor, setAccentColor] = useState('#00b4d8');
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load saved profile + accent from localStorage on mount. Intentional
  // setState-in-effect: localStorage is not available during SSR, so we
  // hydrate with defaults and upgrade once the client takes over. Lazy
  // useState initializers would cause a hydration mismatch.
  useEffect(() => {
    const savedProfile = localStorage.getItem('projectflow-profile');
    if (savedProfile) {
      try {
        const { name: savedName, email: savedEmail } = JSON.parse(savedProfile);
        /* eslint-disable react-hooks/set-state-in-effect */
        if (savedName) setName(savedName);
        if (savedEmail) setEmail(savedEmail);
        /* eslint-enable react-hooks/set-state-in-effect */
      } catch {}
    }
    const savedAccent = localStorage.getItem('projectflow-accent');
    if (savedAccent) {
      setAccentColor(savedAccent);
      document.documentElement.style.setProperty('--accent', savedAccent);
    }
  }, []);

  const accentColors = [
    { name: 'Cyan', value: '#00b4d8' },
    { name: 'Teal', value: '#0891b2' },
    { name: 'Mint', value: '#06d6a0' },
    { name: 'Emerald', value: '#10b981' },
    { name: 'Amber', value: '#f59e0b' },
    { name: 'Rose', value: '#f43f5e' },
  ];

  const handleSaveProfile = () => {
    localStorage.setItem('projectflow-profile', JSON.stringify({ name, email }));
    setShowSaveSuccess(true);
    setTimeout(() => setShowSaveSuccess(false), 2000);
  };

  const handleAccentChange = (color: string) => {
    setAccentColor(color);
    localStorage.setItem('projectflow-accent', color);
    document.documentElement.style.setProperty('--accent', color);
  };

  const handleExportData = () => {
    const data = localStorage.getItem('project-manager-data');
    if (!data) return;

    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `projectflow-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target?.result as string);
        localStorage.setItem('project-manager-data', JSON.stringify(importedData));
        window.location.reload();
      } catch {
        alert('Invalid file format. Please upload a valid JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetData = () => {
    const confirmed = confirm(
      'Are you sure you want to reset all data? This action cannot be undone.'
    );
    if (confirmed) {
      localStorage.removeItem('project-manager-data');
      window.location.reload();
    }
  };

  // Calculate statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'done').length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Calculate most productive day
  const dayCount: { [key: string]: number } = {};
  tasks
    .filter((t) => t.status === 'done')
    .forEach((t) => {
      if (t.completedAt) {
        const day = new Date(t.completedAt).toLocaleDateString('en-US', { weekday: 'long' });
        dayCount[day] = (dayCount[day] || 0) + 1;
      }
    });
  const mostProductiveDay =
    Object.keys(dayCount).length > 0
      ? Object.entries(dayCount).sort((a, b) => b[1] - a[1])[0][0]
      : 'N/A';

  if (!loaded) {
    return (
      <div
        style={{
          minHeight: '100vh',
          backgroundColor: 'var(--bg-primary)',
          color: 'var(--text-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Loading...</div>
      </div>
    );
  }

  return (
    <div
      className="animate-fade-in"
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        padding: '2rem',
      }}
    >
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1
            style={{
              fontSize: '2rem',
              fontWeight: '700',
              marginBottom: '0.5rem',
              color: 'var(--text-primary)',
            }}
          >
            Settings
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
            Manage your preferences
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Profile Section */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h2
              style={{
                fontSize: '1.25rem',
                fontWeight: '600',
                marginBottom: '1.5rem',
                color: 'var(--text-primary)',
              }}
            >
              Profile
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1.5rem' }}>
              <div
                style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '2rem',
                  fontWeight: '700',
                  color: 'white',
                }}
              >
                J
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ marginBottom: '0.25rem', fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Role
                </div>
                <div style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Founder & AI Strategist</div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label
                  style={{
                    display: 'block',
                    marginBottom: '0.5rem',
                    fontSize: '14px',
                    color: 'var(--text-secondary)',
                  }}
                >
                  Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{
                    width: '100%',
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border)',
                    borderRadius: '0.5rem',
                    padding: '0.5rem 0.75rem',
                    color: 'var(--text-primary)',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = 'var(--accent)')}
                  onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}
                />
              </div>
              <div>
                <label
                  style={{
                    display: 'block',
                    marginBottom: '0.5rem',
                    fontSize: '14px',
                    color: 'var(--text-secondary)',
                  }}
                >
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  style={{
                    width: '100%',
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border)',
                    borderRadius: '0.5rem',
                    padding: '0.5rem 0.75rem',
                    color: 'var(--text-primary)',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = 'var(--accent)')}
                  onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <button
                  onClick={handleSaveProfile}
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.5rem',
                    padding: '0.5rem 1rem',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer',
                  }}
                >
                  Save Profile
                </button>
                {showSaveSuccess && (
                  <span
                    style={{
                      fontSize: '14px',
                      color: 'var(--success)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    Saved successfully
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Appearance Section */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h2
              style={{
                fontSize: '1.25rem',
                fontWeight: '600',
                marginBottom: '1.5rem',
                color: 'var(--text-primary)',
              }}
            >
              Appearance
            </h2>
            <div>
              <label
                style={{
                  display: 'block',
                  marginBottom: '1rem',
                  fontSize: '14px',
                  color: 'var(--text-secondary)',
                }}
              >
                Accent Color
              </label>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                {accentColors.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => handleAccentChange(color.value)}
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      backgroundColor: color.value,
                      border: accentColor === color.value ? '2px solid white' : '2px solid transparent',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      boxShadow: accentColor === color.value ? '0 0 0 2px var(--bg-card)' : 'none',
                    }}
                    title={color.name}
                  >
                    {accentColor === color.value && (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={3}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Statistics Section */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h2
              style={{
                fontSize: '1.25rem',
                fontWeight: '600',
                marginBottom: '1.5rem',
                color: 'var(--text-primary)',
              }}
            >
              Statistics
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1rem',
              }}
            >
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                  Total Tasks
                </div>
                <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                  {totalTasks}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                  Completed Tasks
                </div>
                <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--success)' }}>
                  {completedTasks}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                  Projects
                </div>
                <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--info)' }}>
                  {projects.length}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                  Events
                </div>
                <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--warning)' }}>
                  {events.length}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                  Completion Rate
                </div>
                <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--accent)' }}>
                  {completionRate}%
                </div>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                  Most Productive Day
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                  {mostProductiveDay}
                </div>
              </div>
            </div>
          </div>

          {/* Data Management Section */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h2
              style={{
                fontSize: '1.25rem',
                fontWeight: '600',
                marginBottom: '1.5rem',
                color: 'var(--text-primary)',
              }}
            >
              Data Management
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button
                onClick={handleExportData}
                style={{
                  backgroundColor: 'transparent',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border)',
                  borderRadius: '0.5rem',
                  padding: '0.5rem 1rem',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                Export Data
              </button>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleImportData}
                  style={{ display: 'none' }}
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    width: '100%',
                    backgroundColor: 'transparent',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border)',
                    borderRadius: '0.5rem',
                    padding: '0.5rem 1rem',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                    />
                  </svg>
                  Import Data
                </button>
              </div>
              <button
                onClick={handleResetData}
                style={{
                  backgroundColor: 'transparent',
                  color: 'var(--danger)',
                  border: '1px solid var(--danger)',
                  borderRadius: '0.5rem',
                  padding: '0.5rem 1rem',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
                Reset All Data
              </button>
            </div>
          </div>

          {/* About Section */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h2
              style={{
                fontSize: '1.25rem',
                fontWeight: '600',
                marginBottom: '1.5rem',
                color: 'var(--text-primary)',
              }}
            >
              About
            </h2>
            <div style={{ textAlign: 'center' }}>
              <h3
                style={{
                  fontSize: '2rem',
                  fontWeight: '700',
                  background: 'linear-gradient(135deg, var(--accent) 0%, var(--info) 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  marginBottom: '0.5rem',
                }}
              >
                ProjectFlow
              </h3>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                Version 2.0.0
              </p>
              <p style={{ fontSize: '14px', color: 'var(--accent)', marginBottom: '1rem' }}>
                {totalTasks} Tasks | {projects.length} Projects | {events.length} Events
              </p>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                Built with Next.js, TypeScript & Tailwind CSS
              </p>
              <div
                style={{
                  paddingTop: '1rem',
                  borderTop: '1px solid var(--border)',
                  fontSize: '12px',
                  color: 'var(--text-muted)',
                }}
              >
                Single-operator command center. MIT licensed.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
