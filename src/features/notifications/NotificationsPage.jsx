import { Bell, CheckCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import { useAuth, useDonations, useToast } from '@/shared/context';
import { notificationsApi } from '@/shared/api';

export default function NotificationsPage() {
  const { currentUser } = useAuth();
  const { notifications, markNotificationsRead } = useDonations();
  const { toast } = useToast();

  const portal =
    currentUser?.role === 'donor' ? 'donor' : currentUser?.role === 'admin' ? 'admin' : 'receiver';

  const handleMarkAllRead = async () => {
    markNotificationsRead();
    if (localStorage.getItem('shareplate_jwt_v1')) {
      notificationsApi.markRead().catch(() => {});
    }
    toast('All notifications marked as read.', 'info', 2000);
  };

  return (
    <PortalLayout portal={portal}>
      <div className="container" style={{ maxWidth: '820px', paddingTop: 'var(--space-lg)' }}>
        <div className="flex-between" style={{ marginBottom: 'var(--space-md)', flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
          <div>
            <h1 style={{ fontSize: 'var(--font-size-2xl)' }}>Notifications</h1>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              Nearby surplus alerts, claim updates, and handover confirmations.
            </p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleMarkAllRead}>
            <CheckCheck size={14} strokeWidth={1.6} />
            <span>Mark all read</span>
          </button>
        </div>

        <div className="card" style={{ padding: 'var(--space-md)' }}>
          {notifications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 'var(--space-2xl)', color: 'var(--color-text-muted)' }}>
              <Bell size={28} strokeWidth={1.5} style={{ margin: '0 auto 8px' }} />
              <div>No notifications yet.</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
              {notifications.map((n) => (
                <div
                  key={n.id || n._id}
                  style={{
                    padding: 'var(--space-sm) var(--space-md)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    background: n.unread || n.isRead === false ? 'var(--color-primary-surface)' : 'var(--color-surface)'
                  }}
                >
                  <div className="flex-between">
                    <strong style={{ fontSize: 'var(--font-size-sm)' }}>{n.title}</strong>
                    <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                      {n.time || (n.createdAt ? new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent')}
                    </span>
                  </div>
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                    {n.message}
                  </div>
                  {n.link && (
                    <Link to={n.link} style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: 500, display: 'inline-block', marginTop: '4px' }}>
                      Open &rarr;
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PortalLayout>
  );
}
