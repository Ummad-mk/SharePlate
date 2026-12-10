import { Bell, CheckCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import { useAuth, useDonations, useToast } from '@/shared/context';
import { notificationsApi } from '@/shared/api';
import { Button, Card, EmptyState, PageHeader, StatusPill } from '@/shared/components/ui';

export default function NotificationsPage() {
  const { currentUser } = useAuth();
  const { notifications, markNotificationsRead } = useDonations();
  const { toast } = useToast();

  const portal =
    currentUser?.role === 'donor'
      ? 'donor'
      : currentUser?.role === 'admin'
        ? 'admin'
        : currentUser?.role === 'volunteer'
          ? 'volunteer'
          : 'receiver';

  const handleMarkAllRead = async () => {
    markNotificationsRead();
    if (localStorage.getItem('shareplate_jwt_v1')) {
      notificationsApi.markRead().catch(() => {});
    }
    toast('All notifications marked as read.', 'info', 2000);
  };

  return (
    <PortalLayout portal={portal}>
      <div className="container sp-page-pad" style={{ maxWidth: '820px' }}>
        <PageHeader
          title="Notifications"
          subtitle="Nearby surplus alerts, claim updates, and handover confirmations."
          actions={
            <Button variant="outline" size="sm" onClick={handleMarkAllRead}>
              <CheckCheck size={14} strokeWidth={1.6} />
              <span>Mark all read</span>
            </Button>
          }
        />

        <Card padding="md">
          {notifications.length === 0 ? (
            <EmptyState
              compact
              icon={<Bell size={24} strokeWidth={1.5} />}
              title="No notifications yet"
              description="New surplus listings and dispatch updates will appear here."
            />
          ) : (
            <div className="sp-stack-sm">
              {notifications.map((n) => {
                const isUnread = n.unread || n.isRead === false;
                return (
                  <div
                    key={n.id || n._id}
                    className={`sp-leader-row${isUnread ? ' sp-leader-row--top' : ''}`}
                  >
                    <div className="flex-between sp-mb-xs">
                      <div className="sp-inline-gap">
                        <strong className="sp-leader-name">{n.title}</strong>
                        {isUnread ? <StatusPill status="available" label="New" /> : null}
                      </div>
                      <span className="sp-muted-xs">
                        {n.time ||
                          (n.createdAt
                            ? new Date(n.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : 'Recent')}
                      </span>
                    </div>
                    <div className="sp-muted-sm">{n.message}</div>
                    {n.link ? (
                      <Link
                        to={n.link}
                        style={{
                          fontSize: '12px',
                          color: 'var(--action-primary-bg)',
                          fontWeight: 600,
                          display: 'inline-block',
                          marginTop: '6px',
                        }}
                      >
                        Open &rarr;
                      </Link>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </PortalLayout>
  );
}
