'use client';

import { useState, useEffect, useRef } from 'react';
import { Notification } from '@/types';
import { notificationsApi } from '@/lib/api';

export default function Notifications({
  onCountChange,
}: {
  onCountChange?: (count: number) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    notificationsApi.getNotifications()
      .then(setNotifications)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  useEffect(() => {
    onCountChange?.(unreadCount);
  }, [unreadCount, onCountChange]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleClick = async (notif: Notification) => {
    if (notif.isRead) return;
    try {
      await notificationsApi.markAsRead(notif.id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error('Failed to mark notification as read', err);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'LIKE': return '❤️';
      case 'COMMENT': return '💬';
      case 'NEW_POST': return '📝';
      default: return '🔔';
    }
  };

  const formatTime = (ts: string) => {
    try {
      const d = new Date(ts);
      const now = new Date();
      const diffMin = Math.floor((now.getTime() - d.getTime()) / 60000);
      if (diffMin < 1) return 'Just now';
      if (diffMin < 60) return `${diffMin}m ago`;
      const diffHrs = Math.floor(diffMin / 60);
      if (diffHrs < 24) return `${diffHrs}h ago`;
      return `${Math.floor(diffHrs / 24)}d ago`;
    } catch { return ts; }
  };

  return (
    <div ref={wrapperRef} style={{ position: 'relative' }}>
      <button className="navbar__icon-btn" title="Notifications" onClick={() => setIsOpen(!isOpen)}
        style={{ background: 'transparent', border: 'none', cursor: 'pointer', position: 'relative', display: 'flex', alignItems: 'center' }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="24" height="24">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {unreadCount > 0 && (
          <span style={{ position: 'absolute', top: '-4px', right: '-4px', backgroundColor: '#d73a49', color: 'white', borderRadius: '50%', width: '18px', height: '18px', fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', border: '2px solid white' }}>
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div style={{ position: 'absolute', top: '100%', right: 0, width: '360px', backgroundColor: 'white', boxShadow: '0 8px 32px rgba(0,0,0,0.15)', borderRadius: '14px', zIndex: 1000, marginTop: '0.6rem', maxHeight: '440px', overflowY: 'auto', border: '1px solid #e5e7ef' }}>
          <div style={{ padding: '1rem 1.2rem', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, fontSize: '1.05rem', color: '#1a1d2e' }}>Notifications</span>
            {unreadCount > 0 && (
              <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '2px 8px', borderRadius: '99px', backgroundColor: '#eff6ff', color: '#3b82f6' }}>{unreadCount} new</span>
            )}
          </div>

          {loading ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', color: '#888' }}>Loading…</div>
          ) : notifications.length === 0 ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', color: '#888' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🔔</div>
              No notifications yet.
            </div>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {notifications.map((n) => (
                <li key={n.id} onClick={() => handleClick(n)}
                  style={{ padding: '0.85rem 1.2rem', borderBottom: '1px solid #f3f4f6', backgroundColor: n.isRead ? 'white' : '#f0f7ff', display: 'flex', gap: '0.75rem', alignItems: 'flex-start', cursor: n.isRead ? 'default' : 'pointer', transition: 'background-color 0.15s' }}>
                  <span style={{ fontSize: '1.3rem', flexShrink: 0, lineHeight: 1 }}>{getIcon(n.type)}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.9rem', color: '#1a1d2e', lineHeight: 1.45, fontWeight: n.isRead ? 400 : 500 }}>{n.content}</div>
                    <div style={{ fontSize: '0.78rem', color: '#9ca3af', marginTop: '4px' }}>{formatTime(n.createdAt)}</div>
                  </div>
                  {!n.isRead && (
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#3b82f6', flexShrink: 0, marginTop: '6px' }} />
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
