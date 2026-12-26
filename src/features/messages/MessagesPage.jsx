import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Globe, Lock, MessageSquare, Package, Send, Users } from 'lucide-react';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import { useAuth, useDonations, useSocket, useToast } from '@/shared/context';
import { chatApi, messagesApi } from '@/shared/api';
import { Button, ChatBubble, Chip, FilterBar, Input, StatusPill } from '@/shared/components/ui';

const CLAIM_QUICK_REPLIES = [
  { key: 'on_way', label: 'On my way' },
  { key: 'arrived', label: "I've arrived" },
  { key: 'late_15', label: 'Running 15 minutes late' },
  { key: 'pickup_done', label: 'Pickup done' }
];

const ITEM_QUICK_REPLIES = [
  { key: 'still_available', label: 'Is this still available?' },
  { key: 'can_partial', label: 'Can I pick up a partial portion?' },
  { key: 'pickup_time', label: 'What time works best for pickup?' },
  { key: 'bringing_boxes', label: 'I can bring containers' }
];

const DONOR_ITEM_QUICK_REPLIES = [
  { key: 'yes_available', label: 'Yes, still available!' },
  { key: 'partial_ok', label: 'Partial pickup is welcome' },
  { key: 'ready_gate', label: 'Ready at the main gate' },
  { key: 'bring_containers', label: 'Please bring thermal containers' }
];

const ROLE_LABELS = {
  donor: 'Donor',
  volunteer: 'Volunteer / NGO',
  receiver: 'Volunteer / NGO',
  admin: 'Admin'
};

function formatSender(sender) {
  const name = sender?.orgName || sender?.name || 'Participant';
  const roleLabel = ROLE_LABELS[sender?.role] || '';
  return roleLabel ? `${name} · ${roleLabel}` : name;
}

export default function MessagesPage() {
  const { currentUser } = useAuth();
  const { claims: contextClaims } = useDonations();
  const { toast } = useToast();
  const socketCtx = useSocket();
  const socket = socketCtx?.socket;
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = ['general', 'item', 'claim'].includes(searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'general';
  const paramDonationId = searchParams.get('donationId') || '';
  const paramPeerId = searchParams.get('peerId') || '';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [generalMessages, setGeneralMessages] = useState([]);
  const [itemThreads, setItemThreads] = useState([]);
  const [claimThreads, setClaimThreads] = useState([]);
  const [selectedItem, setSelectedItem] = useState(() =>
    paramDonationId ? { donationId: paramDonationId, peerId: paramPeerId } : null
  );
  const [itemThreadMeta, setItemThreadMeta] = useState(null);
  const [itemMessages, setItemMessages] = useState([]);
  const [selectedClaimId, setSelectedClaimId] = useState(null);
  const [claimMessages, setClaimMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const currentUserId = currentUser?._id || currentUser?.id;
  const hasJwt =
    typeof localStorage !== 'undefined' && Boolean(localStorage.getItem('shareplate_jwt_v1'));

  const allClaimThreads = useMemo(
    () => (claimThreads.length > 0 ? claimThreads : contextClaims),
    [claimThreads, contextClaims]
  );

  const selectedClaim = useMemo(
    () => allClaimThreads.find((c) => (c._id || c.claimId) === selectedClaimId) || null,
    [allClaimThreads, selectedClaimId]
  );

  const isClaimReadOnly =
    selectedClaim &&
    ['picked_up', 'Received', 'cancelled', 'timed_out'].includes(selectedClaim.status);

  const loadThreads = useCallback(async () => {
    if (!hasJwt) return;
    try {
      const data = await chatApi.listThreads();
      setItemThreads(Array.isArray(data.itemThreads) ? data.itemThreads : []);
      const fetchedClaims = Array.isArray(data.claimThreads) ? data.claimThreads : [];
      setClaimThreads(fetchedClaims);
      if (!selectedClaimId && fetchedClaims.length > 0) {
        setSelectedClaimId(fetchedClaims[0]._id || fetchedClaims[0].claimId);
      }
      if (!selectedItem && !paramDonationId && data.itemThreads?.length > 0) {
        setSelectedItem({
          donationId: data.itemThreads[0].donationId,
          peerId: data.itemThreads[0].peerId
        });
      }
    } catch {
      // keep existing state
    }
  }, [hasJwt, paramDonationId, selectedClaimId, selectedItem]);

  useEffect(() => {
    loadThreads();
  }, [loadThreads]);

  // Sync URL query params when navigated from a donation card/detail page or notification
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    const donParam = searchParams.get('donationId');
    const peerParam = searchParams.get('peerId') || '';
    if (tabParam && ['general', 'item', 'claim'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
    if (donParam) {
      setSelectedItem({ donationId: donParam, peerId: peerParam });
      if (!tabParam) setActiveTab('item');
    }
  }, [searchParams]);

  // Load General Community Chat
  useEffect(() => {
    if (activeTab !== 'general' || !hasJwt) return;
    setLoadingMessages(true);
    chatApi
      .listGeneral()
      .then(({ messages }) => {
        setGeneralMessages(
          (messages || []).map((m) => ({
            id: m._id,
            senderName: formatSender(m.senderId),
            text: m.text,
            createdAt: m.createdAt,
            isSelf: (m.senderId?._id || m.senderId) === currentUserId
          }))
        );
      })
      .catch(() => {})
      .finally(() => setLoadingMessages(false));
  }, [activeTab, hasJwt, currentUserId]);

  // Load selected Per-Item Private Chat
  useEffect(() => {
    if (activeTab !== 'item' || !selectedItem?.donationId || !hasJwt) return;
    if (socket) {
      socket.emit('join:item', {
        donationId: selectedItem.donationId,
        peerId: selectedItem.peerId
      });
    }
    setLoadingMessages(true);
    chatApi
      .listItemMessages(selectedItem.donationId, selectedItem.peerId)
      .then((res) => {
        setItemThreadMeta({
          threadKey: res.threadKey,
          donationTitle: res.donationTitle,
          areaName: res.areaName,
          peerId: res.peerId,
          peer: res.peer
        });
        setItemMessages(
          (res.messages || []).map((m) => ({
            id: m._id,
            senderName: formatSender(m.senderId),
            text: m.text,
            createdAt: m.createdAt,
            isSelf: (m.senderId?._id || m.senderId) === currentUserId
          }))
        );
      })
      .catch((err) => {
        setItemMessages([]);
        if (err?.response?.data?.message) {
          toast(err.response.data.message, 'warning', 3000);
        }
      })
      .finally(() => setLoadingMessages(false));
  }, [activeTab, selectedItem, hasJwt, socket, currentUserId, toast]);

  // Load selected Claim Chat
  useEffect(() => {
    if (activeTab !== 'claim' || !selectedClaimId || !hasJwt) return;
    if (socket) {
      socket.emit('join:claim', selectedClaimId);
    }
    setLoadingMessages(true);
    messagesApi
      .list(selectedClaimId)
      .then(({ messages }) => {
        setClaimMessages(
          (messages || []).map((m) => ({
            id: m._id,
            senderName: formatSender(m.senderId),
            text: m.text,
            createdAt: m.createdAt,
            isSelf: (m.senderId?._id || m.senderId) === currentUserId
          }))
        );
      })
      .catch(() => setClaimMessages([]))
      .finally(() => setLoadingMessages(false));
  }, [activeTab, selectedClaimId, hasJwt, socket, currentUserId]);

  // Real-time Socket listeners
  useEffect(() => {
    if (!socket) return;

    const appendUnique = (prev, incoming) => {
      if (prev.some((m) => m.id === incoming.id)) return prev;
      return [...prev, incoming];
    };

    const onGeneral = (msg) => {
      setGeneralMessages((prev) =>
        appendUnique(prev, {
          id: msg._id || `g-${Date.now()}`,
          senderName: formatSender(msg.senderId),
          text: msg.text,
          createdAt: msg.createdAt,
          isSelf: (msg.senderId?._id || msg.senderId) === currentUserId
        })
      );
    };

    const onItem = (msg) => {
      if (itemThreadMeta?.threadKey && msg.threadKey === itemThreadMeta.threadKey) {
        setItemMessages((prev) =>
          appendUnique(prev, {
            id: msg._id || `i-${Date.now()}`,
            senderName: formatSender(msg.senderId),
            text: msg.text,
            createdAt: msg.createdAt,
            isSelf: (msg.senderId?._id || msg.senderId) === currentUserId
          })
        );
      }
      loadThreads();
    };

    const onClaim = (msg) => {
      if (selectedClaimId && msg.claimId === selectedClaimId) {
        setClaimMessages((prev) =>
          appendUnique(prev, {
            id: msg._id || `c-${Date.now()}`,
            senderName: formatSender(msg.senderId),
            text: msg.text,
            createdAt: msg.createdAt,
            isSelf: (msg.senderId?._id || msg.senderId) === currentUserId
          })
        );
      }
    };

    socket.on('chat:general:new', onGeneral);
    socket.on('chat:item:new', onItem);
    socket.on('message:new', onClaim);
    return () => {
      socket.off('chat:general:new', onGeneral);
      socket.off('chat:item:new', onItem);
      socket.off('message:new', onClaim);
    };
  }, [socket, currentUserId, itemThreadMeta?.threadKey, selectedClaimId, loadThreads]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [generalMessages.length, itemMessages.length, claimMessages.length, activeTab]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    const next = new URLSearchParams(searchParams);
    next.set('tab', tab);
    if (tab !== 'item') {
      next.delete('donationId');
      next.delete('peerId');
    }
    setSearchParams(next, { replace: true });
  };

  const handleSend = async (text, quickReplyKey = '') => {
    const clean = text.trim();
    if (!clean || sending) return;
    if (!hasJwt) {
      toast('Please sign in to send messages.', 'warning');
      return;
    }

    setSending(true);
    try {
      if (activeTab === 'general') {
        const { message } = await chatApi.sendGeneral(clean, quickReplyKey);
        setGeneralMessages((prev) =>
          prev.some((m) => m.id === message._id)
            ? prev
            : [
                ...prev,
                {
                  id: message._id,
                  senderName: formatSender(message.senderId),
                  text: message.text,
                  createdAt: message.createdAt,
                  isSelf: true
                }
              ]
        );
      } else if (activeTab === 'item' && selectedItem?.donationId) {
        const { message, threadKey, peerId } = await chatApi.sendItemMessage(
          selectedItem.donationId,
          clean,
          { peerId: itemThreadMeta?.peerId || selectedItem.peerId, quickReplyKey }
        );
        if (threadKey && !itemThreadMeta?.threadKey) {
          setItemThreadMeta((prev) => ({ ...(prev || {}), threadKey, peerId }));
        }
        setItemMessages((prev) =>
          prev.some((m) => m.id === message._id)
            ? prev
            : [
                ...prev,
                {
                  id: message._id,
                  senderName: formatSender(message.senderId),
                  text: message.text,
                  createdAt: message.createdAt,
                  isSelf: true
                }
              ]
        );
        loadThreads();
      } else if (activeTab === 'claim' && selectedClaimId && !isClaimReadOnly) {
        const { message } = await messagesApi.send(selectedClaimId, clean, quickReplyKey);
        setClaimMessages((prev) =>
          prev.some((m) => m.id === message._id)
            ? prev
            : [
                ...prev,
                {
                  id: message._id,
                  senderName: formatSender(message.senderId),
                  text: message.text,
                  createdAt: message.createdAt,
                  isSelf: true
                }
              ]
        );
      }
      setInputText('');
    } catch (err) {
      toast(err?.response?.data?.message || 'Unable to send message.', 'danger');
    } finally {
      setSending(false);
    }
  };

  const portal = ['donor', 'receiver', 'volunteer', 'admin'].includes(currentUser?.role)
    ? currentUser.role
    : 'receiver';

  const displayedMessages =
    activeTab === 'general'
      ? generalMessages
      : activeTab === 'item'
        ? itemMessages
        : claimMessages;

  const canSend =
    activeTab === 'general'
      ? true
      : activeTab === 'item'
        ? Boolean(selectedItem?.donationId)
        : Boolean(selectedClaimId && !isClaimReadOnly);

  const isDonorUser = (currentUser?.backendRole || currentUser?.role) === 'donor';
  const quickReplies =
    activeTab === 'item'
      ? isDonorUser
        ? DONOR_ITEM_QUICK_REPLIES
        : ITEM_QUICK_REPLIES
      : activeTab === 'claim'
        ? CLAIM_QUICK_REPLIES
        : [];

  return (
    <PortalLayout portal={portal}>
      <div className="container" style={{ paddingTop: 'var(--space-lg)', paddingBottom: 'var(--space-xl)' }}>
        <div style={{ marginBottom: 'var(--space-md)' }}>
          <h1 style={{ fontSize: 'var(--font-size-2xl)' }}>Messages</h1>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
            Coordinate in the community room, chat privately with a donor about any listing, or message on active claims.
          </p>
        </div>

        {/* Channel Switcher Tabs */}
        <FilterBar className="sp-mb-md">
          <Chip active={activeTab === 'general'} onClick={() => handleTabChange('general')}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Globe size={14} strokeWidth={1.7} />
              General Chat
            </span>
          </Chip>
          <Chip
            active={activeTab === 'item'}
            count={itemThreads.length || undefined}
            onClick={() => handleTabChange('item')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Package size={14} strokeWidth={1.7} />
              Item Private Chats
            </span>
          </Chip>
          <Chip
            active={activeTab === 'claim'}
            count={allClaimThreads.length || undefined}
            onClick={() => handleTabChange('claim')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <MessageSquare size={14} strokeWidth={1.7} />
              Claim Chats
            </span>
          </Chip>
        </FilterBar>

        <div
          className={activeTab === 'general' ? '' : 'grid-cols-2'}
          style={{ gap: 'var(--space-lg)', alignItems: 'start' }}
        >
          {/* Left thread list for Item or Claim tabs */}
          {activeTab === 'item' && (
            <div className="card" style={{ padding: 'var(--space-md)' }}>
              <h2
                style={{
                  fontSize: 'var(--font-size-md)',
                  marginBottom: 'var(--space-sm)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <Package size={16} strokeWidth={1.6} />
                <span>Private Item Threads ({itemThreads.length})</span>
              </h2>
              {itemThreads.length === 0 && !selectedItem?.donationId ? (
                <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)', paddingBlock: 'var(--space-md)' }}>
                  No private item chats yet. Open any surplus listing and click &ldquo;Message Donor&rdquo; to start a 1-to-1 chat.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                  {itemThreads.map((t) => {
                    const active =
                      selectedItem?.donationId === t.donationId &&
                      (!selectedItem?.peerId || selectedItem?.peerId === t.peerId);
                    return (
                      <button
                        key={t.threadKey}
                        type="button"
                        onClick={() =>
                          setSelectedItem({ donationId: t.donationId, peerId: t.peerId })
                        }
                        style={{
                          textAlign: 'left',
                          padding: 'var(--space-sm) var(--space-md)',
                          borderRadius: 'var(--radius-md)',
                          border: `1px solid ${active ? 'var(--color-primary)' : 'var(--color-border)'}`,
                          background: active ? 'var(--color-primary-surface)' : 'var(--color-surface)'
                        }}
                      >
                        <div className="flex-between">
                          <strong style={{ fontSize: 'var(--font-size-sm)' }}>
                            {t.donationTitle}
                          </strong>
                          <span className="badge badge-primary">{t.areaName}</span>
                        </div>
                        <div
                          style={{
                            fontSize: 'var(--font-size-xs)',
                            color: 'var(--color-text-secondary)',
                            marginTop: '2px'
                          }}
                        >
                          {formatSender(t.otherUser)}
                        </div>
                        {t.lastMessage?.text && (
                          <div
                            style={{
                              fontSize: 'var(--font-size-xs)',
                              color: 'var(--color-text-muted)',
                              marginTop: '4px',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis'
                            }}
                          >
                            {t.lastMessage.text}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'claim' && (
            <div className="card" style={{ padding: 'var(--space-md)' }}>
              <h2
                style={{
                  fontSize: 'var(--font-size-md)',
                  marginBottom: 'var(--space-sm)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <MessageSquare size={16} strokeWidth={1.6} />
                <span>Claim Threads ({allClaimThreads.length})</span>
              </h2>
              {allClaimThreads.length === 0 ? (
                <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)', paddingBlock: 'var(--space-md)' }}>
                  No active claims yet. Claim a surplus listing to coordinate pickup handover.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                  {allClaimThreads.map((c) => {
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
                          <strong style={{ fontSize: 'var(--font-size-sm)' }}>
                            {c.title || `Claim ${c.claimId}`}
                          </strong>
                          <span className="badge badge-primary">{c.status}</span>
                        </div>
                        <div
                          style={{
                            fontSize: 'var(--font-size-xs)',
                            color: 'var(--color-text-secondary)',
                            marginTop: '2px'
                          }}
                        >
                          {c.receiverName ? `${c.donor} · ${c.receiverName}` : c.donor || 'SharePlate Partner'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Chat Pane */}
          <div
            className="card"
            style={{
              padding: 'var(--space-md)',
              minHeight: '440px',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <div
              className="flex-between"
              style={{
                paddingBottom: 'var(--space-sm)',
                borderBottom: '1px solid var(--border-subtle)',
                marginBottom: 'var(--space-sm)'
              }}
            >
              <strong style={{ fontSize: 'var(--size-sm)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                {activeTab === 'general' && (
                  <>
                    <Users size={15} strokeWidth={1.7} />
                    <span>General Community Chat (All Roles)</span>
                  </>
                )}
                {activeTab === 'item' && (
                  <>
                    <Lock size={14} strokeWidth={1.7} />
                    <span>
                      {itemThreadMeta?.donationTitle
                        ? `${itemThreadMeta.donationTitle} · Private Chat with ${itemThreadMeta.peer?.orgName || itemThreadMeta.peer?.name || 'Donor'}`
                        : 'Select an item thread or click Message Donor on any listing'}
                    </span>
                  </>
                )}
                {activeTab === 'claim' && (
                  <span>
                    {selectedClaim
                      ? selectedClaim.title || `Claim ${selectedClaim.claimId}`
                      : 'Select a claim thread'}
                  </span>
                )}
              </strong>
              {activeTab === 'claim' && isClaimReadOnly && (
                <StatusPill
                  status="delivered"
                  showDot={false}
                  label={
                    <span className="sp-inline-gap-xs">
                      <Lock size={11} strokeWidth={1.75} /> Read-only after pickup
                    </span>
                  }
                />
              )}
            </div>

            <div
              className="sp-stack-sm"
              style={{
                flex: 1,
                overflowY: 'auto',
                marginBottom: 'var(--space-md)',
                maxHeight: '320px'
              }}
            >
              {loadingMessages ? (
                <div className="sp-muted-xs text-center" style={{ marginTop: '2rem' }}>
                  Loading messages…
                </div>
              ) : displayedMessages.length === 0 ? (
                <div className="sp-muted-xs text-center" style={{ marginTop: '2rem' }}>
                  {activeTab === 'general'
                    ? 'No community messages yet. Say hello to donors, volunteers, and NGOs.'
                    : activeTab === 'item'
                      ? selectedItem?.donationId
                        ? 'No messages on this item yet. Ask about quantity, packaging, or pickup time.'
                        : 'Open a donation listing and click Message Donor to start a private chat.'
                      : selectedClaim
                        ? 'No messages yet. Send a quick reply below.'
                        : 'Select a conversation to view messages.'}
                </div>
              ) : (
                displayedMessages.map((m) => (
                  <ChatBubble
                    key={m.id}
                    message={m.text}
                    senderName={m.senderName}
                    isOwn={m.isSelf}
                  />
                ))
              )}
              <div ref={bottomRef} />
            </div>

            {canSend && (
              <>
                {quickReplies.length > 0 && (
                  <FilterBar className="sp-mb-xs">
                    {quickReplies.map((qr) => (
                      <Chip key={qr.key} onClick={() => handleSend(qr.label, qr.key)}>
                        {qr.label}
                      </Chip>
                    ))}
                  </FilterBar>
                )}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend(inputText);
                  }}
                  className="sp-inline-gap"
                >
                  <Input
                    type="text"
                    maxLength={500}
                    placeholder={
                      activeTab === 'general'
                        ? 'Message everyone in SharePlate (max 500 chars)'
                        : 'Type a private message (max 500 chars)'
                    }
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                  />
                  <Button type="submit" variant="primary" size="sm" disabled={sending || !inputText.trim()}>
                    <Send size={14} strokeWidth={1.6} />
                    <span>Send</span>
                  </Button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
