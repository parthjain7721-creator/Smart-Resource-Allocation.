import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Home, Map, ClipboardList, User } from 'lucide-react';

export default function BottomNav() {
  const { userProfile } = useAuth();
  const dashboardPath = userProfile?.role === 'coordinator' ? '/coordinator' : '/volunteer';

  const items = [
    { to: dashboardPath, label: 'Home', icon: Home },
    { to: '/map', label: 'Map', icon: Map },
    { to: '/notifications', label: 'Tasks', icon: ClipboardList },
    { to: '/profile/me', label: 'Profile', icon: User },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-border safe-area-bottom">
      <div className="flex items-center justify-around h-16">
        {items.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-3 py-2 text-xs font-medium transition-colors
              ${isActive ? 'text-primary' : 'text-text-muted'}`
            }
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
