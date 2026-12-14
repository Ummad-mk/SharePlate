import { useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Bell,
  Bike,
  Building2,
  Home,
  LayoutDashboard,
  MapPin,
  MessageSquare,
  Package,
  PlusCircle,
  ShieldCheck,
  Truck,
  User,
  Utensils,
} from 'lucide-react';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import BottomTabBar from '@/shared/components/BottomTabBar.jsx';
import { PageCornerArches } from '@/shared/components/heritage';
import AppHeader from './AppHeader.jsx';

const PORTAL_MENUS = {
  donor: [
    { to: '/donor/dashboard', label: 'Dashboard', mobileLabel: 'Donor Dashboard', Icon: LayoutDashboard },
    { to: '/donor/post-food', label: 'Post Food', mobileLabel: 'Post Surplus Food', Icon: PlusCircle },
    { to: '/donor/track', label: 'Track Delivery', mobileLabel: 'Track Deliveries', Icon: Truck },
    { to: '/messages', label: 'Messages', mobileLabel: 'Messages', Icon: MessageSquare },
    { to: '/notifications', label: 'Alerts', mobileLabel: 'Notifications', Icon: Bell },
    { to: '/donor/profile', label: 'Profile', mobileLabel: 'Kitchen Profile', Icon: User },
  ],
  receiver: [
    { to: '/receiver/feed', label: 'Live Feed', mobileLabel: 'Live Food Feed', Icon: Utensils },
    { to: '/receiver/claims', label: 'My Claims', mobileLabel: 'My Claims', Icon: Package },
    { to: '/receiver/map', label: 'Map View', mobileLabel: 'Map View', Icon: MapPin },
    { to: '/messages', label: 'Messages', mobileLabel: 'Messages', Icon: MessageSquare },
    { to: '/notifications', label: 'Alerts', mobileLabel: 'Notifications', Icon: Bell },
    { to: '/receiver/profile', label: 'Profile', mobileLabel: 'NGO Profile', Icon: Building2 },
  ],
  volunteer: [
    { to: '/volunteer/tasks', label: 'Rescue Tasks', mobileLabel: 'Rescue Tasks', Icon: Bike },
    { to: '/receiver/map', label: 'Live Map', mobileLabel: 'Live Map', Icon: MapPin },
    { to: '/messages', label: 'Messages', mobileLabel: 'Messages', Icon: MessageSquare },
    { to: '/notifications', label: 'Alerts', mobileLabel: 'Notifications', Icon: Bell },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Overview', mobileLabel: 'Admin Console', Icon: ShieldCheck },
    { to: '/donor/dashboard', label: 'Donor Portal', mobileLabel: 'Donor Portal', Icon: Utensils },
    { to: '/receiver/feed', label: 'Receiver Feed', mobileLabel: 'Receiver Feed', Icon: Package },
    { to: '/volunteer/tasks', label: 'Volunteer Tasks', mobileLabel: 'Volunteer Tasks', Icon: Bike },
  ],
};

export default function PortalLayout({ portal = 'donor', children }) {
  const { currentUser } = useAuth();
  const activePortal = portal || currentUser?.role || 'donor';
  const navItems = PORTAL_MENUS[activePortal] || PORTAL_MENUS.donor;
  const isAdmin = currentUser?.role === 'admin';

  useEffect(() => {
    document.body.classList.add('dashboard-body');
    return () => document.body.classList.remove('dashboard-body');
  }, []);

  const drawerFooter = (
    <>
      {isAdmin ? (
        <>
          <Link to="/donor/dashboard" className="nav-link sp-drawer-link">
            <Utensils size={16} strokeWidth={1.6} />
            <span>Donor Portal</span>
          </Link>
          <Link to="/receiver/feed" className="nav-link sp-drawer-link">
            <Package size={16} strokeWidth={1.6} />
            <span>Receiver Feed</span>
          </Link>
          <Link to="/volunteer/tasks" className="nav-link sp-drawer-link">
            <Bike size={16} strokeWidth={1.6} />
            <span>Volunteer Portal</span>
          </Link>
          <Link to="/admin/dashboard" className="nav-link sp-drawer-link">
            <ShieldCheck size={16} strokeWidth={1.6} />
            <span>Admin Console</span>
          </Link>
        </>
      ) : null}
      <Link to="/" className="nav-link sp-drawer-link">
        <Home size={16} strokeWidth={1.6} />
        <span>Public Home</span>
      </Link>
    </>
  );

  return (
    <>
      <AppHeader mode="portal" navLinks={navItems} drawerFooter={drawerFooter} />

      <div className="sp-portal-shell">
        <aside className="sp-portal-sidebar" aria-label="Portal Sidebar">
          <div className="sp-sidebar-section">
            {activePortal.charAt(0).toUpperCase() + activePortal.slice(1)} workspace
          </div>
          {navItems.map((item) => {
            const Icon = item.Icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `sp-sidebar-link${isActive ? ' active' : ''}`
                }
              >
                <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
          <div className="sp-sidebar-section">Public</div>
          <Link to="/" className="sp-sidebar-link">
            <Home size={17} strokeWidth={1.7} aria-hidden="true" />
            <span>Public Home</span>
          </Link>
        </aside>

        <main className="dashboard-main sp-portal-main sp-page-with-arches">
          <PageCornerArches size="sm" />
          {children}
        </main>
      </div>

      <BottomTabBar portal={activePortal} />
    </>
  );
}
