import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  LayoutDashboard, Map, Bell, User, Menu, X, ChevronLeft,
  PlusCircle, LogOut, Heart, ClipboardList, Home
} from 'lucide-react';

const VOLUNTEER_NAV = [
  { to: '/volunteer', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/map', label: 'Map View', icon: Map },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/profile/me', label: 'My Profile', icon: User },
];

const COORDINATOR_NAV = [
  { to: '/coordinator', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/needs/new', label: 'Post Need', icon: PlusCircle },
  { to: '/map', label: 'Map View', icon: Map },
  { to: '/notifications', label: 'Notifications', icon: Bell },
];

export default function Sidebar({ collapsed, onToggle }) {
  const { userProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const navItems = userProfile?.role === 'coordinator' ? COORDINATOR_NAV : VOLUNTEER_NAV;

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <aside
      className={`hidden md:flex flex-col bg-white border-r border-border h-screen fixed left-0 top-0 z-40 transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-border">
        <div className="w-8 h-8 rounded-lg hero-gradient flex items-center justify-center flex-shrink-0">
          <Heart className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <span className="font-heading font-bold text-lg text-text-primary whitespace-nowrap">
            CommunityPulse
          </span>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 py-4 px-2 space-y-1">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
              ${isActive
                ? 'bg-primary/10 text-primary'
                : 'text-text-muted hover:bg-gray-100 hover:text-text-primary'
              } ${collapsed ? 'justify-center' : ''}`
            }
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Bottom section */}
      <div className="border-t border-border p-2 space-y-1">
        <button
          onClick={handleSignOut}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-text-muted hover:bg-red-50 hover:text-danger transition-all w-full ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>

        <button
          onClick={onToggle}
          className="flex items-center justify-center w-full p-2 rounded-lg text-text-muted hover:bg-gray-100 transition-all"
        >
          <ChevronLeft className={`w-5 h-5 transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
        </button>
      </div>
    </aside>
  );
}
