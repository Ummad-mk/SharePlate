import { useState } from 'react';
import { Award, Download, FileText, Star, Utensils } from 'lucide-react';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';
import { Avatar, StatusPill } from '@/shared/components/ui';

export default function DonorProfilePage() {
  const { currentUser } = useAuth();
  const { toast } = useToast();

  const [orgName, setOrgName] = useState(currentUser?.organization || 'Nishat Banquet & Royal Hall');
  const [headChef, setHeadChef] = useState(currentUser?.name || 'Chef Usman Tariq');
  const [phone, setPhone] = useState('+92 42 3575 8899');
  const [email, setEmail] = useState(currentUser?.email || 'usman@nishatbanquets.pk');
  const [address, setAddress] = useState('Rear Loading Gate 2, Nishat Banquet, MM Alam Road, Gulberg III, Lahore');

  const handleSubmit = (e) => {
    e.preventDefault();
    toast('Kitchen profile details updated.', 'success');
  };

  const handleDownloadCert = () => {
    toast('Generating audited Certificate of Social Impact PDF...', 'info');
    setTimeout(() => {
      toast('Certificate downloaded (Demo simulation).', 'success');
    }, 1500);
  };

  return (
    <PortalLayout portal="donor">
      <div className="container" style={{ maxWidth: '860px', paddingTop: 'var(--space-lg)' }}>
        <div
          className="card"
          style={{
            padding: 'var(--space-xl)',
            marginBottom: 'var(--space-lg)',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-lg)',
            flexWrap: 'wrap'
          }}
        >
          <Avatar
            src={currentUser?.avatar || 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=200&q=80'}
            name={headChef}
            size="xl"
          />
          <div style={{ flex: 1, minWidth: '220px' }}>
            <h1 style={{ fontSize: 'var(--font-size-xl)', marginBottom: '2px' }}>{orgName}</h1>
            <p className="sp-muted-sm">
              {headChef} &middot; Gulberg III, Lahore
            </p>
            <div className="sp-inline-wrap sp-mt-md">
              <StatusPill status="claimed" showDot={false} label={<span className="sp-inline-gap-xs"><Award size={12} /> Gold donor</span>} />
              <StatusPill status="delivered" showDot={false} label={<span className="sp-inline-gap-xs"><Utensils size={12} /> 850+ meals saved</span>} />
              <StatusPill status="available" showDot={false} label={<span className="sp-inline-gap-xs"><Star size={12} /> 4.95 PFA rating</span>} />
            </div>
          </div>
        </div>

        <div className="form-card" style={{ marginBottom: 'var(--space-xl)' }}>
          <h3 style={{ fontSize: 'var(--font-size-lg)', marginBottom: 'var(--space-md)' }}>Kitchen Information</h3>
          <form onSubmit={handleSubmit}>
            <div className="grid-cols-2">
              <div className="form-group">
                <label className="form-label" htmlFor="org-name">Establishment Name</label>
                <input
                  type="text"
                  id="org-name"
                  className="form-control"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="head-chef">Head Chef / Operations Contact</label>
                <input
                  type="text"
                  id="head-chef"
                  className="form-control"
                  value={headChef}
                  onChange={(e) => setHeadChef(e.target.value)}
                />
              </div>
            </div>

            <div className="grid-cols-2">
              <div className="form-group">
                <label className="form-label" htmlFor="org-phone">Emergency Dispatch Phone</label>
                <input
                  type="tel"
                  id="org-phone"
                  className="form-control"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="org-email">Email Notification Address</label>
                <input
                  type="email"
                  id="org-email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="org-address">Standard Pickup Loading Dock</label>
              <input
                type="text"
                id="org-address"
                className="form-control"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-md" style={{ marginTop: 'var(--space-xs)' }}>
              Save Profile Updates
            </button>
          </form>
        </div>

        <div className="card" style={{ padding: 'var(--space-lg)', background: 'var(--color-bg-alt)', border: '1px dashed var(--color-border)' }}>
          <div className="flex-between" style={{ flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
            <div>
              <h4 style={{ fontSize: 'var(--font-size-base)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText size={16} strokeWidth={1.6} style={{ color: 'var(--color-primary)' }} />
                Annual Food Donation Impact Certificate (FY 2025-26)
              </h4>
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', margin: 0 }}>
                Audited statement of 850 meals (1,105 kg CO2e offset) for corporate ESG reporting and tax deduction.
              </p>
            </div>
            <button type="button" onClick={handleDownloadCert} className="btn btn-outline btn-sm">
              <Download size={14} strokeWidth={1.6} />
              <span>Download PDF Certificate</span>
            </button>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
