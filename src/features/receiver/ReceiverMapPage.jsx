import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import MapView from '@/shared/components/MapView.jsx';
import { MapLegend } from '@/shared/components/map';
import { PageHeader, RoleBadge } from '@/shared/components/ui';

export default function ReceiverMapPage() {
  return (
    <PortalLayout portal="receiver">
      <div className="container" style={{ paddingTop: 'var(--space-lg)' }}>
        <PageHeader
          eyebrow={<RoleBadge role="receiver" />}
          title="Nearby surplus donations"
          subtitle="Click any pin to view dish details, safe window, and jump straight to reserve it."
        />

        <MapView zoom={12} height="550px" showControls />

        <MapLegend />
      </div>
    </PortalLayout>
  );
}
