import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Bike,
  Check,
  Download,
  Plus,
  RefreshCw,
  ShieldCheck,
  Utensils,
  Zap,
} from 'lucide-react';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import { useDonations, useToast } from '@/shared/context';
import { adminApi } from '@/shared/api';
import { formatCountdown } from '@/shared/utils/format.js';
import {
  Button,
  Card,
  ConfirmDialog,
  CountdownChip,
  PageHeader,
  RoleBadge,
  Stat,
  StatGrid,
  StatusPill,
  Table,
  Tabs,
} from '@/shared/components/ui';
import { MuhrSeal } from '@/shared/components/heritage';

const DEMO_USERS_LIST = [
  {
    _id: 'u-1',
    name: 'Fatima Begum',
    orgName: 'Edhi Foundation Shelter Home',
    email: 'care@edhilahore.org',
    role: 'volunteer',
    isVerified: true,
  },
  {
    _id: 'u-2',
    name: 'Omar Farooq',
    orgName: 'New Hope Community Kitchen',
    email: 'pending@shareplate.pk',
    role: 'volunteer',
    isVerified: false,
  },
  {
    _id: 'u-3',
    name: 'Chef Usman Tariq',
    orgName: 'Nishat Banquet & Royal Hall',
    email: 'usman@nishatbanquets.pk',
    role: 'donor',
    isVerified: true,
  },
];

function CountdownCell({ safeUntil }) {
  const [countdown, setCountdown] = useState(() => formatCountdown(safeUntil));

  useEffect(() => {
    setCountdown(formatCountdown(safeUntil));
    const id = setInterval(() => setCountdown(formatCountdown(safeUntil)), 1000);
    return () => clearInterval(id);
  }, [safeUntil]);

  return (
    <CountdownChip
      text={countdown.text}
      urgent={countdown.isExpired || countdown.isUrgent}
    />
  );
}

export default function AdminDashboardPage() {
  const {
    donations,
    claims,
    tasks,
    impact,
    reports,
    addDonation,
    addNotification,
    resetDemoData,
  } = useDonations();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('listings');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [users, setUsers] = useState(DEMO_USERS_LIST);
  const [adminReports, setAdminReports] = useState(() =>
    reports.length > 0
      ? reports
      : [
          {
            _id: 'rep-1',
            reason: 'Delay at pickup gate (>25 min wait)',
            status: 'open',
            createdAt: new Date().toISOString(),
          },
        ]
  );

  useEffect(() => {
    if (!localStorage.getItem('shareplate_jwt_v1')) return;
    adminApi.listUsers().then((d) => d?.users && setUsers(d.users)).catch(() => {});
    adminApi.listReports().then((d) => d?.reports && setAdminReports(d.reports)).catch(() => {});
  }, []);

  const handleToggleVerify = async (userId, nextVal) => {
    setUsers((prev) =>
      prev.map((u) => (u._id === userId ? { ...u, isVerified: nextVal } : u))
    );
    if (localStorage.getItem('shareplate_jwt_v1')) {
      adminApi.verifyUser(userId, nextVal).catch(() => {});
    }
    toast(nextVal ? 'NGO / volunteer verified.' : 'Verification revoked.', 'success', 2500);
  };

  const handleResolveReport = async (reportId) => {
    setAdminReports((prev) =>
      prev.map((r) => ((r._id || r.id) === reportId ? { ...r, status: 'resolved' } : r))
    );
    if (localStorage.getItem('shareplate_jwt_v1')) {
      adminApi.resolveReport(reportId, 'resolved', 'Reviewed by SharePlate Ops').catch(() => {});
    }
    toast('Dispute report marked as resolved.', 'success', 2500);
  };

  const handleBroadcastAlert = () => {
    addNotification({
      title: 'Urgent surplus alert',
      message: 'Banquet hall surplus posted: 150 hot meals need immediate rescue dispatch.',
      time: 'Just now',
    });
    toast('Broadcast alert dispatched to all nearby shelters and volunteers.', 'success', 3500);
  };

  const handleConfirmReset = () => {
    resetDemoData();
    setConfirmResetOpen(false);
    toast('Platform demo state restored to initial baseline.', 'info', 3000);
  };

  const handleSeedDonation = () => {
    const sample = addDonation({
      title: '50 Fresh Biryani Packs & Salads',
      category: 'Cooked Meals',
      type: 'cooked',
      quantity: '50 servings',
      servingsEstimate: 50,
      donor: {
        name: 'Nishat Banquet & Royal Hall',
        type: 'Wedding Hall',
        rating: 4.95,
        verified: true,
        pfa: 'PFA-LHR-2024-9128',
      },
      address: 'MM Alam Road, Gulberg III, Lahore',
      city: 'Lahore',
      lat: 31.5135 + (Math.random() - 0.5) * 0.01,
      lng: 74.3512 + (Math.random() - 0.5) * 0.01,
      distance: '1.4 km',
      safeUntil: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
      foodSafetyVerified: true,
      dietary: ['Halal', 'Insulated Sealed'],
      photo:
        'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
    });
    toast(`Created new surplus listing: "${sample.title}"`, 'success', 3000);
  };

  const handleExportAudit = () => {
    const data = {
      timestamp: new Date().toISOString(),
      donations,
      claims,
      tasks,
      impact,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shareplate_audit_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Platform audit log exported successfully.', 'success', 2500);
  };

  const userColumns = [
    {
      key: 'orgName',
      label: 'Name / Organization',
      render: (u) => (
        <div>
          <strong>{u.orgName || u.name}</strong>
          <div className="sp-muted-xs">{u.name}</div>
        </div>
      ),
    },
    { key: 'role', label: 'Role', render: (u) => <RoleBadge role={u.role} /> },
    { key: 'email', label: 'Email' },
    {
      key: 'isVerified',
      label: 'Verification',
      render: (u) => (
        <StatusPill
          status={u.isVerified ? 'available' : 'claimed'}
          label={u.isVerified ? 'Verified' : 'Pending review'}
        />
      ),
    },
    {
      key: 'action',
      label: 'Action',
      render: (u) => (
        <Button
          variant={u.isVerified ? 'outline' : 'green'}
          size="sm"
          onClick={() => handleToggleVerify(u._id, !u.isVerified)}
        >
          <Check size={13} strokeWidth={1.75} />
          <span>{u.isVerified ? 'Revoke' : 'Verify NGO'}</span>
        </Button>
      ),
    },
  ];

  const reportColumns = [
    { key: 'id', label: 'Report ID', render: (r) => <span className="tabular-nums">{r._id || r.id}</span> },
    { key: 'reason', label: 'Reason' },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <StatusPill
          status={r.status === 'resolved' ? 'delivered' : 'urgent'}
          label={r.status}
        />
      ),
    },
    {
      key: 'resolution',
      label: 'Resolution',
      render: (r) => {
        const rid = r._id || r.id;
        const resolved = r.status === 'resolved';
        return (
          <Button
            variant="outline"
            size="sm"
            disabled={resolved}
            onClick={() => handleResolveReport(rid)}
          >
            {resolved ? 'Resolved' : 'Mark resolved'}
          </Button>
        );
      },
    },
  ];

  const listingColumns = [
    {
      key: 'title',
      label: 'Item / ID',
      render: (d) => (
        <div>
          <strong style={{ color: 'var(--action-primary-bg)' }}>{d.title}</strong>
          <div className="sp-muted-xs">{d.id}</div>
        </div>
      ),
    },
    {
      key: 'donor',
      label: 'Donor',
      render: (d) => (
        <div>
          <div>{d.donor?.name || 'Local kitchen'}</div>
          <StatusPill status="claimed" label="Verified PFA" showDot={false} />
        </div>
      ),
    },
    { key: 'category', label: 'Category', render: (d) => d.category || 'Cooked meals' },
    { key: 'quantity', label: 'Quantity', render: (d) => <strong>{d.quantity}</strong> },
    {
      key: 'safeUntil',
      label: 'Safety window',
      render: (d) => <CountdownCell safeUntil={d.safeUntil} />,
    },
    {
      key: 'status',
      label: 'Status',
      render: (d) => <StatusPill status={d.status || 'available'} />,
    },
    {
      key: 'audit',
      label: 'Quick action',
      render: (d) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => toast(`Safety audit verified for ${d.id}`, 'success', 2000)}
        >
          Audit OK
        </Button>
      ),
    },
  ];

  return (
    <PortalLayout portal="admin">
      <div className="container sp-page-pad">
        <PageHeader
          eyebrow={
            <span className="sp-inline-gap">
              <RoleBadge role="admin" />
              <MuhrSeal variant="jade" size={14} label="System Operational" />
            </span>
          }
          title="Platform operations console"
          subtitle="Supervising donor kitchens, verified recipient shelters, volunteer routes, and food safety compliance."
        />

        <StatGrid>
          <Stat
            icon={<Utensils size={20} strokeWidth={1.6} />}
            tone="green"
            value={`${(impact?.mealsSaved || 4850).toLocaleString()}+`}
            label="Cumulative meals rescued"
          />
          <Stat
            icon={<ShieldCheck size={20} strokeWidth={1.6} />}
            tone="haldi"
            value={donations.length}
            label="Active food listings"
          />
          <Stat
            icon={<Bike size={20} strokeWidth={1.6} />}
            tone="indigo"
            value={tasks.length}
            label="Active rescue dispatches"
          />
          <Stat
            icon={<AlertTriangle size={20} strokeWidth={1.6} />}
            tone="brick"
            value={adminReports.filter((r) => r.status !== 'resolved').length}
            label="Open dispute reports"
          />
        </StatGrid>

        <div className="sp-mt-xl">
          <Tabs
            activeId={activeTab}
            onChange={setActiveTab}
            items={[
              { id: 'listings', label: 'Listings & audits', count: donations.length },
              { id: 'users', label: 'Verify NGOs & users', count: users.length },
              { id: 'reports', label: 'Reports & disputes', count: adminReports.length },
            ]}
          />

          {activeTab === 'listings' ? (
            <div id="audit-feed" className="sp-mb-lg">
              <div className="flex-between sp-mb-sm">
                <div>
                  <h2 className="sp-card-h3">Live platform listings and safety audits</h2>
                  <p className="sp-muted-xs">
                    Real-time listings synchronized across donor kitchens and recipient shelters.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toast('Audit table is synchronized live.', 'info', 2000)}
                >
                  <RefreshCw size={14} strokeWidth={1.6} />
                  <span>Sync live</span>
                </Button>
              </div>
              <Table columns={listingColumns} rows={donations} keyField="id" />
            </div>
          ) : null}

          {activeTab === 'users' ? (
            <div className="sp-mb-lg">
              <Table columns={userColumns} rows={users} keyField="_id" />
            </div>
          ) : null}

          {activeTab === 'reports' ? (
            <div className="sp-mb-lg">
              <Table
                columns={reportColumns}
                rows={adminReports}
                keyField="_id"
              />
            </div>
          ) : null}
        </div>

        {/* Collapsed Developer & Demo Controls */}
        <Card padding="lg" id="system-tools" className="sp-mt-xl">
          <details>
            <summary
              style={{
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: 'var(--size-base)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Zap size={16} strokeWidth={1.7} aria-hidden="true" />
              <span>Developer tools &amp; demo simulator</span>
            </summary>
            <p className="sp-muted-xs sp-mt-md sp-mb-md">
              Trigger sample listings, broadcast alerts, export JSON audits, or reset the local demo state.
            </p>
            <div className="sp-inline-wrap">
              <Button variant="outline" size="sm" onClick={handleBroadcastAlert}>
                <Bell size={14} strokeWidth={1.6} />
                <span>Broadcast surplus alert</span>
              </Button>
              <Button variant="outline" size="sm" onClick={handleSeedDonation}>
                <Plus size={14} strokeWidth={1.6} />
                <span>Generate sample listing</span>
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportAudit}>
                <Download size={14} strokeWidth={1.6} />
                <span>Export audit log (JSON)</span>
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => setConfirmResetOpen(true)}
              >
                <AlertTriangle size={14} strokeWidth={1.6} />
                <span>Restore initial demo state</span>
              </Button>
            </div>
          </details>
        </Card>

        <ConfirmDialog
          open={confirmResetOpen}
          title="Restore demo dataset?"
          message="This resets all local listings, claims, and notifications back to the initial baseline."
          confirmLabel="Restore demo state"
          tone="danger"
          onConfirm={handleConfirmReset}
          onCancel={() => setConfirmResetOpen(false)}
        />
      </div>
    </PortalLayout>
  );
}
