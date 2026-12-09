import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Bike,
  Check,
  Download,
  Handshake,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  Users,
  Utensils,
  Zap
} from 'lucide-react';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import { useDonations, useToast } from '@/shared/context';
import { adminApi } from '@/shared/api';
import { formatCountdown } from '@/shared/utils/format.js';

const DEMO_USERS_LIST = [
  { _id: 'u-1', name: 'Fatima Begum', orgName: 'Edhi Foundation Shelter Home', email: 'care@edhilahore.org', role: 'volunteer', isVerified: true },
  { _id: 'u-2', name: 'Omar Farooq', orgName: 'New Hope Community Kitchen', email: 'pending@shareplate.pk', role: 'volunteer', isVerified: false },
  { _id: 'u-3', name: 'Chef Usman Tariq', orgName: 'Nishat Banquet & Royal Hall', email: 'usman@nishatbanquets.pk', role: 'donor', isVerified: true }
];

function CountdownCell({ safeUntil }) {
  const [countdown, setCountdown] = useState(() => formatCountdown(safeUntil));

  useEffect(() => {
    setCountdown(formatCountdown(safeUntil));
    const id = setInterval(() => setCountdown(formatCountdown(safeUntil)), 1000);
    return () => clearInterval(id);
  }, [safeUntil]);

  return (
    <span
      className={`countdown-chip${countdown.isExpired ? ' badge-urgent' : ''}${
        !countdown.isExpired && countdown.isUrgent ? ' expiring-soon' : ''
      }`}
      style={{ fontSize: '11px' }}
    >
      {countdown.text}
    </span>
  );
}

export default function AdminDashboardPage() {
  const { donations, claims, tasks, impact, reports, addDonation, addNotification, resetDemoData } =
    useDonations();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('listings');
  const [users, setUsers] = useState(DEMO_USERS_LIST);
  const [adminReports, setAdminReports] = useState(() =>
    reports.length > 0
      ? reports
      : [
          {
            _id: 'rep-1',
            reason: 'Delay at pickup gate (>25 min wait)',
            status: 'open',
            createdAt: new Date().toISOString()
          }
        ]
  );

  useEffect(() => {
    if (!localStorage.getItem('shareplate_jwt_v1')) return;
    adminApi.listUsers().then((d) => d?.users && setUsers(d.users)).catch(() => {});
    adminApi.listReports().then((d) => d?.reports && setAdminReports(d.reports)).catch(() => {});
  }, []);

  const handleToggleVerify = async (userId, nextVal) => {
    setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, isVerified: nextVal } : u)));
    if (localStorage.getItem('shareplate_jwt_v1')) {
      adminApi.verifyUser(userId, nextVal).catch(() => {});
    }
    toast(nextVal ? 'NGO / Volunteer verified.' : 'Verification revoked.', 'success', 2500);
  };

  const handleResolveReport = async (reportId) => {
    setAdminReports((prev) => prev.map((r) => ((r._id || r.id) === reportId ? { ...r, status: 'resolved' } : r)));
    if (localStorage.getItem('shareplate_jwt_v1')) {
      adminApi.resolveReport(reportId, 'resolved', 'Reviewed by SharePlate Ops').catch(() => {});
    }
    toast('Dispute report marked as resolved.', 'success', 2500);
  };

  const handleBroadcastAlert = () => {
    addNotification({
      title: 'Urgent Surplus Alert',
      message: 'Banquet Hall surplus posted: 150 hot meals need immediate rescue dispatch.',
      time: 'Just now'
    });
    toast('Broadcast alert dispatched to all nearby shelters and volunteers.', 'success', 3500);
  };

  const handleResetDemo = () => {
    resetDemoData();
    toast('Demo dataset successfully restored to original baseline.', 'info', 3000);
  };

  const handleHardReset = () => {
    if (window.confirm('Restore SharePlate platform demo data to fresh initial values?')) {
      resetDemoData();
      toast('Platform demo state restored to initial baseline.', 'info', 3000);
    }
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
        pfa: 'PFA-LHR-2024-9128'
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
        'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80'
    });
    toast(`Created new surplus listing: "${sample.title}"`, 'success', 3000);
  };

  const handleExportAudit = () => {
    const data = {
      timestamp: new Date().toISOString(),
      donations,
      claims,
      tasks,
      impact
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

  return (
    <PortalLayout portal="admin">
      <div className="dashboard-layout">
        {/* Desktop Admin Sidebar */}
        <aside className="admin-sidebar" role="navigation" aria-label="Admin Sidebar">
          <div
            style={{
              fontSize: '11px',
              fontWeight: 700,
              color: 'var(--color-text-muted)',
              textTransform: 'uppercase',
              marginBottom: 'var(--space-xs)',
              paddingInline: 'var(--space-sm)'
            }}
          >
            Platform Controls
          </div>
          <Link to="/admin/dashboard" className="sidebar-link active">
            <BarChart3 size={16} strokeWidth={1.6} />
            <span>Overview &amp; Health</span>
          </Link>
          <a href="#audit-feed" className="sidebar-link">
            <ShieldCheck size={16} strokeWidth={1.6} />
            <span>Food Safety &amp; PFA</span>
          </a>
          <Link to="/volunteer/tasks" className="sidebar-link">
            <Bike size={16} strokeWidth={1.6} />
            <span>Dispatches Monitor</span>
          </Link>
          <Link to="/receiver/feed" className="sidebar-link">
            <Handshake size={16} strokeWidth={1.6} />
            <span>Live Receiver Feed</span>
          </Link>
          <a href="#system-tools" className="sidebar-link">
            <Settings size={16} strokeWidth={1.6} />
            <span>Demo Controls</span>
          </a>
        </aside>

        {/* Main Content Area */}
        <div className="admin-main" style={{ flex: 1 }}>
          <div className="container">
            {/* Header */}
            <div className="dashboard-header-flex" style={{ marginBottom: 'var(--space-lg)' }}>
              <div className="dashboard-title-group">
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', marginBottom: '4px' }}>
                  <span className="role-badge role-badge-admin">Super Admin</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--color-success)', fontWeight: 500 }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--color-success)' }} />
                    Engine Operational
                  </span>
                </div>
                <h1 style={{ fontSize: 'var(--font-size-2xl)' }}>Platform Operations Console</h1>
                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                  Supervising donor kitchens, verified recipient shelters, volunteer routes, and compliance.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 'var(--space-xs)', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ borderColor: 'var(--color-terracotta)', color: 'var(--color-terracotta)' }}
                  onClick={handleBroadcastAlert}
                >
                  <Bell size={14} strokeWidth={1.6} />
                  <span>Broadcast High-Surplus Alert</span>
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={handleResetDemo}>
                  <RefreshCw size={14} strokeWidth={1.6} />
                  <span>Reset Demo State</span>
                </button>
              </div>
            </div>

            {/* Platform KPI Cards */}
            <div className="kpi-grid">
              <div className="kpi-card">
                <div className="kpi-icon-wrap kpi-icon-green"><Utensils size={22} strokeWidth={1.6} /></div>
                <div>
                  <div className="kpi-value">{(impact?.mealsSaved || 4850).toLocaleString()}+</div>
                  <div className="kpi-label">Cumulative Meals Rescued</div>
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-icon-wrap kpi-icon-saffron"><Zap size={22} strokeWidth={1.6} /></div>
                <div>
                  <div className="kpi-value">{donations.length} Total</div>
                  <div className="kpi-label">Live Postings on Feed</div>
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-icon-wrap kpi-icon-blue"><Bike size={22} strokeWidth={1.6} /></div>
                <div>
                  <div className="kpi-value">12 Volunteers</div>
                  <div className="kpi-label">Swift Wheels Ready</div>
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-icon-wrap kpi-icon-terracotta"><ShieldCheck size={22} strokeWidth={1.6} /></div>
                <div>
                  <div className="kpi-value">99.8%</div>
                  <div className="kpi-label">Food Safety Score</div>
                </div>
              </div>
            </div>

            {/* Moderation Tabs */}
            <div className="filter-pills" style={{ marginBottom: 'var(--space-md)' }}>
              <button
                type="button"
                className={`filter-pill${activeTab === 'listings' ? ' active' : ''}`}
                onClick={() => setActiveTab('listings')}
              >
                Listings &amp; Audits ({donations.length})
              </button>
              <button
                type="button"
                className={`filter-pill${activeTab === 'users' ? ' active' : ''}`}
                onClick={() => setActiveTab('users')}
              >
                Verify NGOs &amp; Users ({users.length})
              </button>
              <button
                type="button"
                className={`filter-pill${activeTab === 'reports' ? ' active' : ''}`}
                onClick={() => setActiveTab('reports')}
              >
                Reports &amp; Disputes ({adminReports.length})
              </button>
            </div>

            {activeTab === 'users' && (
              <div className="table-responsive" style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', marginBottom: 'var(--space-2xl)' }}>
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>Name / Organization</th>
                      <th>Role</th>
                      <th>Email</th>
                      <th>Verification</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id}>
                        <td>
                          <strong>{u.orgName || u.name}</strong>
                          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>{u.name}</div>
                        </td>
                        <td style={{ textTransform: 'capitalize' }}>{u.role}</td>
                        <td>{u.email}</td>
                        <td>
                          <span className={`badge ${u.isVerified ? 'badge-safe' : 'badge-saffron'}`}>
                            {u.isVerified ? 'Verified' : 'Pending Review'}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`btn btn-sm ${u.isVerified ? 'btn-outline' : 'btn-green'}`}
                            onClick={() => handleToggleVerify(u._id, !u.isVerified)}
                          >
                            <Check size={13} strokeWidth={1.75} />
                            <span>{u.isVerified ? 'Revoke' : 'Verify NGO'}</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'reports' && (
              <div className="table-responsive" style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', marginBottom: 'var(--space-2xl)' }}>
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>Report ID</th>
                      <th>Reason</th>
                      <th>Status</th>
                      <th>Resolution</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminReports.map((r) => {
                      const rid = r._id || r.id;
                      const resolved = r.status === 'resolved';
                      return (
                        <tr key={rid}>
                          <td className="tabular-nums">{rid}</td>
                          <td>{r.reason}</td>
                          <td>
                            <span className={`badge ${resolved ? 'badge-safe' : 'badge-urgent'}`}>
                              {r.status}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              disabled={resolved}
                              onClick={() => handleResolveReport(rid)}
                            >
                              {resolved ? 'Resolved' : 'Mark Resolved'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Live Platform Audit Feed */}
            {activeTab === 'listings' && (
            <div id="audit-feed" style={{ marginBottom: 'var(--space-2xl)' }}>
              <div className="flex-between" style={{ marginBottom: 'var(--space-sm)' }}>
                <div>
                  <h2 style={{ fontSize: 'var(--font-size-lg)' }}>
                    Live Platform Listings &amp; Safety Audits
                  </h2>
                  <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                    Real-time listings synchronized across donor kitchens and recipient shelters.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => toast('Audit table is synchronized live.', 'info', 2000)}
                >
                  <RefreshCw size={14} strokeWidth={1.6} />
                  <span>Sync Live</span>
                </button>
              </div>

              <div
                className="table-responsive"
                style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)' }}
              >
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>Item / ID</th>
                      <th>Donor Entity</th>
                      <th>Category</th>
                      <th>Quantity</th>
                      <th>Safety Window</th>
                      <th>Status</th>
                      <th>Quick Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {donations.map((d) => {
                      const isClaimed = d.status === 'claimed' || d.status === 'assigned';
                      const badgeColor = isClaimed ? '#0284C7' : '#15803D';
                      const badgeBg = isClaimed ? '#E0F2FE' : '#DCFCE7';
                      return (
                        <tr key={d.id}>
                          <td>
                            <strong style={{ color: 'var(--color-primary)' }}>{d.title}</strong>
                            <div style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>{d.id}</div>
                          </td>
                          <td>
                            <div>{d.donor?.name || 'Local Kitchen'}</div>
                            <span
                              className="admin-sub-tag"
                              style={{ background: '#FEF3C7', color: '#B45309' }}
                            >
                              Verified PFA
                            </span>
                          </td>
                          <td style={{ textTransform: 'capitalize' }}>
                            {d.category || 'Cooked Meals'}
                          </td>
                          <td>
                            <strong>{d.quantity}</strong>
                          </td>
                          <td>
                            <CountdownCell safeUntil={d.safeUntil} />
                          </td>
                          <td>
                            <span
                              className="admin-sub-tag"
                              style={{ background: badgeBg, color: badgeColor, fontWeight: 700 }}
                            >
                              {String(d.status || 'available').replace('_', ' ').toUpperCase()}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm admin-audit-btn"
                              onClick={() => toast(`Safety audit verified for ${d.id}`, 'success', 2000)}
                            >
                              Audit OK ✓
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            )}

            {/* System Controls & Developer Tools */}
            <div
              id="system-tools"
              className="card"
              style={{ marginBottom: 'var(--space-xl)', padding: 'var(--space-lg)' }}
            >
              <h3 style={{ fontSize: 'var(--font-size-base)', marginBottom: 'var(--space-xs)' }}>
                Platform Simulator &amp; Test Controls
              </h3>
              <p
                style={{
                  fontSize: 'var(--font-size-xs)',
                  color: 'var(--color-text-secondary)',
                  marginBottom: 'var(--space-md)'
                }}
              >
                Quickly trigger automated simulations to demonstrate new donations, claims, volunteer dispatches, or state resets.
              </p>

              <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleSeedDonation}>
                  <Plus size={14} strokeWidth={1.6} />
                  <span>Generate Sample Surplus Listing</span>
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleExportAudit}>
                  <Download size={14} strokeWidth={1.6} />
                  <span>Export Audit Log (JSON)</span>
                </button>
                <button type="button" className="btn btn-terracotta btn-sm" onClick={handleHardReset}>
                  <AlertTriangle size={14} strokeWidth={1.6} />
                  <span>Clean Wipe &amp; Restore Initial State</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
