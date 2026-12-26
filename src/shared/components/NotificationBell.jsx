import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { useDonations } from '@/shared/context/DonationsContext.jsx';

export default function NotificationBell() {
  const { notifications, markNotificationsRead } = useDonations();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handleDocClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('click', handleDocClick);
    return () => document.removeEventListener('click', handleDocClick);
  }, []);

  const handleToggle = (e) => {
    e.stopPropagation();
    const next = !open;
    setOpen(next);
    if (next && unreadCount > 0) {
      markNotificationsRead();
    }
  };

  return (
    <div className="notification-wrapper" ref={wrapperRef}>
      <button
        type="button"
        className="btn-icon notification-bell-btn"
        aria-label="Notifications"
        aria-expanded={open}
        onClick={handleToggle}
      >
        <Bell size={18} strokeWidth={1.6} />
        {unreadCount > 0 && (
          <span className="notification-badge tabular-nums">{unreadCount}</span>
        )}
      </button>

      <div className={`notification-dropdown${open ? ' open' : ''}`}>
        <div className="notification-header">
          <span>Alerts &amp; Notifications</span>
          <span style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: 600 }}>
            Live Feed
          </span>
        </div>
        <div className="notification-list">
          {notifications.length === 0 ? (
            <div style={{ padding: '1rem', fontSize: '13px', color: 'var(--color-text-muted)', textAlign: 'center' }}>
              No notifications yet.
            </div>
          ) : (
            notifications.slice(0, 6).map((n) => (
              <div key={n.id || n._id} className={`notification-item${n.unread ? ' unread' : ''}`}>
                <div className="notification-title">{n.title}</div>
                <div className="notification-msg">{n.message}</div>
                <div className="notification-time">
                  {n.time || (n.createdAt ? new Date(n.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '')}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
