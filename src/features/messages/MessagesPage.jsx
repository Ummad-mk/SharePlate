import { useEffect, useMemo, useState } from 'react';
import { Lock, MessageSquare, Send } from 'lucide-react';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import { useAuth, useDonations, useSocket, useToast } from '@/shared/context';
import { messagesApi } from '@/shared/api';

const QUICK_REPLIES = [
  { key: 'on_way', label: 'On my way' },
  { key: 'arrived', label: "I've arrived" },
  { key: 'late_15', label: 'Running 15 minutes late' },
  { key: 'pickup_done', label: 'Pickup done' }
];

export default function MessagesPage() {
  const { currentUser } = useAuth();
  const { claims } = useDonations();
  const { toast } = useToast();
  const socketCtx = useSocket();
  const socket = socketCtx?.socket;

  const [selectedClaimId, setSelectedClaimId] = useState(
    () => claims[0]?.claimId || claims[0]?._id || null
  );
  const [messagesByClaim, setMessagesByClaim] = useState(() => ({
    [claims[0]?.claimId || 'default']: [
      {
        id: 'm-1',
        senderName: 'Nishat Banquet Kitchen',
        text: 'Food is packed in thermal cambros at Rear Gate 2.',
        createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
        isSelf: false
      }
    ]
  }));
  const [inputText, setInputText] = useState('');

  const selectedClaim = useMemo(
    () => claims.find((c) => (c._id || c.claimId) === selectedClaimId) || claims[0],
    [claims, selectedClaimId]
  );

  const isReadOnly =
    selectedClaim &&
    ['picked_up', 'Received', 'cancelled', 'timed_out'].includes(selectedClaim.status);

  useEffect(() => {
    if (!selectedClaimId) return;
    if (socket) {
      socket.emit('join:claim', selectedClaimId);
    }

    if (localStorage.getItem('shareplate_jwt_v1') && selectedClaim?._id) {
      messagesApi
        .list(selectedClaim._id)
        .then(({ messages }) => {
          setMessagesByClaim((prev) => ({
            ...prev,
            [selectedClaimId]: messages.map((m) => ({
              id: m._id,
              senderName: m.senderId?.orgName || m.senderId?.name || 'Participant',
              text: m.text,
              createdAt: m.createdAt,
              isSelf: m.senderId?._id === currentUser?._id
            }))
          }));
        })
        .catch(() => {});
    }
  }, [selectedClaimId, selectedClaim?._id, socket, currentUser?._id]);

  useEffect(() => {
    if (!socket) return;
    const onNewMessage = (msg) => {
      const cid = msg.claimId;
      setMessagesByClaim((prev) => ({
        ...prev,
        [cid]: [
          ...(prev[cid] || []),
          {
            id: msg._id || `m-${Date.now()}`,
            senderName: msg.senderId?.orgName || msg.senderId?.name || 'Participant',
            text: msg.text,
            createdAt: msg.createdAt,
            isSelf: msg.senderId?._id === currentUser?._id
          }
        ]
      }));
    };
    socket.on('message:new', onNewMessage);
    return () => socket.off('message:new', onNewMessage);
  }, [socket, currentUser?._id]);

  const sendMessage = async (text, quickReplyKey = '') => {
    const clean = text.trim();
    if (!clean || !selectedClaimId || isReadOnly) return;

    if (localStorage.getItem('shareplate_jwt_v1') && selectedClaim?._id) {
      try {
        await messagesApi.send(selectedClaim._id, clean, quickReplyKey);
        setInputText('');
        return;
      } catch (err) {
        toast(err?.response?.data?.message || 'Unable to send message.', 'danger');
        return;
      }
    }

    setMessagesByClaim((prev) => ({
      ...prev,
      [selectedClaimId]: [
        ...(prev[selectedClaimId] || []),
        {
          id: `m-${Date.now()}`,
          senderName: currentUser?.organization || currentUser?.name || 'You',
          text: clean,
          createdAt: new Date().toISOString(),
          isSelf: true
        }
      ]
    }));
    setInputText('');
  };

  const portal = currentUser?.role === 'donor' ? 'donor' : currentUser?.role === 'admin' ? 'admin' : 'receiver';
  const activeMessages = messagesByClaim[selectedClaimId] || [];

  return (
    <PortalLayout portal={portal}>
      <div className="container" style={{ paddingTop: 'var(--space-lg)' }}>
        <div style={{ marginBottom: 'var(--space-md)' }}>
          <h1 style={{ fontSize: 'var(--font-size-2xl)' }}>Claim Messages</h1>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
            Coordinate pickup gate, timing, and handover directly with the other party.
          </p>
        </div>

        <div className="grid-cols-2" style={{ gap: 'var(--space-lg)', alignItems: 'start' }}>
          {/* Inbox */}
          <div className="card" style={{ padding: 'var(--space-md)' }}>
            <h2 style={{ fontSize: 'var(--font-size-md)', marginBottom: 'var(--space-sm)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MessageSquare size={16} strokeWidth={1.6} />
              <span>Active Claim Threads ({claims.length})</span>
            </h2>
            {claims.length === 0 ? (
              <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)', paddingBlock: 'var(--space-md)' }}>
                No active claims yet. Claim a surplus listing to start messaging.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                {claims.map((c) => {
                  const id = c._id || c.claimId;
                  const active = id === selectedClaimId;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSelectedClaimId(id)}
                      style={{
                        textAlign: 'left',
                        padding: 'var(--space-sm) var(--space-md)',
                        borderRadius: 'var(--radius-md)',
                        border: `1px solid ${active ? 'var(--color-primary)' : 'var(--color-border)'}`,
                        background: active ? 'var(--color-primary-surface)' : 'var(--color-surface)'
                      }}
                    >
                      <div className="flex-between">
                        <strong style={{ fontSize: 'var(--font-size-sm)' }}>{c.title || `Claim ${c.claimId}`}</strong>
                        <span className="badge badge-primary">{c.status}</span>
                      </div>
                      <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                        {c.donor || c.receiverName || 'SharePlate Partner'}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Chat Pane */}
          <div className="card" style={{ padding: 'var(--space-md)', minHeight: '420px', display: 'flex', flexDirection: 'column' }}>
            <div className="flex-between" style={{ paddingBottom: 'var(--space-sm)', borderBottom: '1px solid var(--color-border)', marginBottom: 'var(--space-sm)' }}>
              <strong style={{ fontSize: 'var(--font-size-sm)' }}>
                {selectedClaim ? selectedClaim.title || `Claim ${selectedClaim.claimId}` : 'Select a thread'}
              </strong>
              {isReadOnly && (
                <span className="badge badge-safe" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Lock size={11} strokeWidth={1.75} /> Read-only after pickup
                </span>
              )}
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)', overflowY: 'auto', marginBottom: 'var(--space-md)', maxHeight: '260px' }}>
              {activeMessages.length === 0 ? (
                <div style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', textAlign: 'center', marginTop: '2rem' }}>
                  No messages yet. Send a quick reply below.
                </div>
              ) : (
                activeMessages.map((m) => (
                  <div
                    key={m.id}
                    style={{
                      alignSelf: m.isSelf ? 'flex-end' : 'flex-start',
                      maxWidth: '80%',
                      padding: 'var(--space-xs) var(--space-sm)',
                      borderRadius: 'var(--radius-md)',
                      background: m.isSelf ? 'var(--color-primary)' : 'var(--color-bg-alt)',
                      color: m.isSelf ? '#FFFFFF' : 'var(--color-text-main)',
                      fontSize: 'var(--font-size-sm)'
                    }}
                  >
                    <div style={{ fontSize: '10px', opacity: 0.8, marginBottom: '2px' }}>{m.senderName}</div>
                    <div>{m.text}</div>
                  </div>
                ))
              )}
            </div>

            {!isReadOnly && selectedClaim && (
              <>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: 'var(--space-xs)' }}>
                  {QUICK_REPLIES.map((qr) => (
                    <button
                      key={qr.key}
                      type="button"
                      className="filter-pill"
                      onClick={() => sendMessage(qr.label, qr.key)}
                    >
                      {qr.label}
                    </button>
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendMessage(inputText);
                  }}
                  style={{ display: 'flex', gap: 'var(--space-xs)' }}
                >
                  <input
                    type="text"
                    className="form-control"
                    maxLength={500}
                    placeholder="Type a message (max 500 chars)"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                  />
                  <button type="submit" className="btn btn-primary btn-sm">
                    <Send size={14} strokeWidth={1.6} />
                    <span>Send</span>
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
