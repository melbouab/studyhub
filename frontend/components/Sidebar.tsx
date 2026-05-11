'use client';

import '@/styles/sidebar.css';
import { useAuth } from '@/context/AuthContext';
import { useEffect, useState } from 'react';
import { notificationsApi } from '@/lib/api';
import Link from 'next/link';
import { 
  Home, 
  Library, 
  BookOpen, 
  Bookmark, 
  MessageSquare, 
  Bell, 
  User as UserIcon, 
  Settings 
} from 'lucide-react';

interface SidebarProps {
  activePath?: string;
}

export default function Sidebar({ activePath = '/' }: SidebarProps) {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch real notification count
  useEffect(() => {
    notificationsApi.getNotifications()
      .then((data) => {
        setUnreadCount(data.filter((n) => !n.isRead).length);
      })
      .catch(console.error);
  }, []);

  type MenuItem = {
    label: string;
    href: string;
    icon: React.ReactNode;
    badge?: string | null;
  };

  const menuItems: MenuItem[] = [
    { label: 'Feed', href: '/', icon: <Home size={18} strokeWidth={1.8} /> },
    { label: 'Library', href: '/library', icon: <Library size={18} strokeWidth={1.8} /> },
    { label: 'Modules', href: '/modules', icon: <BookOpen size={18} strokeWidth={1.8} /> },
    { label: 'Saved Posts', href: '/saved', icon: <Bookmark size={18} strokeWidth={1.8} /> },
  ];

  const personalItems: MenuItem[] = [
    { label: 'Messages', href: '/messages', icon: <MessageSquare size={18} strokeWidth={1.8} /> },
    { label: 'Notifications', href: '/notifications', badge: unreadCount > 0 ? String(unreadCount) : null, icon: <Bell size={18} strokeWidth={1.8} /> },
  ];

  const accountItems: MenuItem[] = [
    { label: 'My Profile', href: '/profile', icon: <UserIcon size={18} strokeWidth={1.8} /> },
    { label: 'Settings', href: '/settings', icon: <Settings size={18} strokeWidth={1.8} /> },
  ];

  const displayName = user ? `${user.firstName} ${user.lastName}` : 'Guest';
  const displayRole = user?.role ? user.role.charAt(0) + user.role.slice(1).toLowerCase() : '';
  const initials = user ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}` : '?';

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sidebar__brand">
        <div className="sidebar__logo">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="#fff"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
        </div>
        <span className="sidebar__wordmark">Study<span>Hub</span></span>
      </div>

      {/* Menu */}
      <div>
        <p className="sidebar__section-label">MENU</p>
        <ul className="sidebar__nav">
          {menuItems.map((item) => (
            <li key={item.label} className="sidebar__nav-item">
              <Link href={item.href} className={`sidebar__nav-link${activePath === item.href ? ' active' : ''}`}>
                {item.icon}
                <span className="nav-label">{item.label}</span>
                {item.badge && <span className="nav-badge">{item.badge}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Personal */}
      <div>
        <p className="sidebar__section-label">PERSONAL</p>
        <ul className="sidebar__nav">
          {personalItems.map((item) => (
            <li key={item.label} className="sidebar__nav-item">
              <Link href={item.href} className={`sidebar__nav-link${activePath === item.href ? ' active' : ''}`}>
                {item.icon}
                <span className="nav-label">{item.label}</span>
                {item.badge && <span className="nav-badge">{item.badge}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Account */}
      <div>
        <p className="sidebar__section-label">ACCOUNT</p>
        <ul className="sidebar__nav">
          {accountItems.map((item) => (
            <li key={item.label} className="sidebar__nav-item">
              <Link href={item.href} className={`sidebar__nav-link${activePath === item.href ? ' active' : ''}`}>
                {item.icon}
                <span className="nav-label">{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Profile */}
      <div className="sidebar__profile">
        <div className="sidebar__profile-inner">
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt="" className="sidebar__avatar" />
          ) : (
            <div className="sidebar__avatar-placeholder">{initials}</div>
          )}
          <div className="sidebar__profile-info">
            <div className="sidebar__profile-name">{displayName}</div>
            <div className="sidebar__profile-role">{displayRole}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
