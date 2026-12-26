import { useState } from 'react';
import { Bell, BellRing, CheckCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import { useAuth, useDonations, useToast } from '@/shared/context';
import { notificationsApi } from '@/shared/api';
import { Button, Card, PageHeader, StatusPill } from '@/shared/components/ui';
import { JharokhaEmptyState } from '@/shared/components/heritage';

export default function NotificationsPage() {
  const { currentUser } = useAuth();
  const { notifications, markNotificationsRead } = useDonations();
  const { toast } = useToast();
  const [pushEnabled, setPushEnabled] = useState(Boolean(currentUser?.pushEnabled));
  const [subscribing, setSubscribing] = useState(false);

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

  const handleTogglePush = async () => {
    setSubscribing(true);
    try {
      if (pushEnabled) {
        await notificationsApi.unsubscribePush();
        setPushEnabled(false);
        toast('Browser push alerts disabled.', 'info', 2500);
        return;
      }

      if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
        await Notification.requestPermission();
      }

      let subscription = null;
      if ('serviceWorker' in navigator) {
        try {
          const reg = await navigator.serviceWorker.ready;
          const existing = await reg.pushManager?.getSubscription();
          if (existing) subscription = existing.toJSON();
        } catch {
          // ignore SW read errors
        }
      }

      if (!subscription?.endpoint) {
        toast('Browser push is not configured on this device yet. In-app alerts remain active.', 'info', 3500);
        return;
      }

      await notificationsApi.subscribePush(subscription);
      setPushEnabled(true);
      toast('Push alert preferences saved to MongoDB.', 'success', 3000);
    } catch {
      toast('Unable to update push notification settings.', 'danger', 2500);
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <PortalLayout portal={portal}>
      <div className="container sp-page-pad" style={{ maxWidth: '820px' }}>
        <PageHeader
          title="Notifications"
          subtitle="Nearby surplus alerts, claim updates, and handover confirmations."
          actions={
            <div className="sp-inline-wrap">
              <Button
                variant={pushEnabled ? 'green' : 'outline'}
                size="sm"
                onClick={handleTogglePush}
                loading={subscribing}
              >
                <BellRing size={14} strokeWidth={1.6} />
                <span>{pushEnabled ? 'Push alerts on' : 'Enable push alerts'}</span>
              </Button>
              <Button variant="outline" size="sm" onClick={handleMarkAllRead}>
                <CheckCheck size={14} strokeWidth={1.6} />
                <span>Mark all read</span>
              </Button>
            </div>
          }
        />

        <Card padding="md">
          {notifications.length === 0 ? (
            <JharokhaEmptyState
              icon={<Bell size={26} strokeWidth={1.5} />}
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
