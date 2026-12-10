import { NavLink } from 'react-router-dom';
import {
  Bell,
  Bike,
  Clock,
  Home,
  ListChecks,
  MapPin,
  MessageSquare,
  PlusCircle,
  User,
  Utensils,
} from 'lucide-react';

const DONOR_TABS = [
  { to: '/donor/dashboard', label: 'Home', Icon: Home },
  { to: '/donor/post-food', label: 'Post', Icon: PlusCircle },
  { to: '/donor/track', label: 'Track', Icon: Clock },
  { to: '/donor/profile', label: 'Profile', Icon: User },
];

const RECEIVER_TABS = [
  { to: '/receiver/feed', label: 'Feed', Icon: Utensils },
  { to: '/receiver/map', label: 'Map', Icon: MapPin },
  { to: '/receiver/claims', label: 'Claims', Icon: ListChecks },
  { to: '/receiver/profile', label: 'Profile', Icon: User },
];

const VOLUNTEER_TABS = [
  { to: '/volunteer/tasks', label: 'Tasks', Icon: Bike },
  { to: '/receiver/map', label: 'Map', Icon: MapPin },
  { to: '/messages', label: 'Messages', Icon: MessageSquare },
  { to: '/notifications', label: 'Alerts', Icon: Bell },
];

const TABS_BY_PORTAL = {
  donor: DONOR_TABS,
  receiver: RECEIVER_TABS,
  volunteer: VOLUNTEER_TABS,
};

export default function BottomTabBar({ portal = 'donor' }) {
  const tabs = TABS_BY_PORTAL[portal];
  if (!tabs) return null;

  return (
    <nav className="bottom-tab-bar" aria-label="Mobile Bottom Navigation">
      {tabs.map((tab) => {
        const Icon = tab.Icon;
        return (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) => `tab-item${isActive ? ' active' : ''}`}
          >
            <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
            <span>{tab.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
