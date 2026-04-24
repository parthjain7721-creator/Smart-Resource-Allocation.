import { useAuth } from '../../contexts/AuthContext';
import { Bell, Search, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';

export default function TopBar({ onMobileMenuToggle, notificationCount = 3 }) {
  const { currentUser, userProfile } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-border h-16 flex items-center px-4 md:px-6 gap-4">
      {/* Mobile menu button */}
      <button
        onClick={onMobileMenuToggle}
        className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
      >
        <Menu className="w-5 h-5 text-text-muted" />
      </button>

      {/* Search */}
      <div className="flex-1 max-w-md relative hidden sm:block">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
        <input
          type="text"
          placeholder="Search needs, locations..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-full bg-bg-gray border-none text-sm text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      <div className="flex-1 sm:hidden" />

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Notification bell */}
        <Link
          to="/notifications"
          className="relative p-2 rounded-full hover:bg-gray-100 transition-colors"
        >
          <Bell className="w-5 h-5 text-text-muted" />
          {notificationCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-danger text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-bounce-in">
              {notificationCount > 9 ? '9+' : notificationCount}
            </span>
          )}
        </Link>

        {/* User avatar */}
        <Link to="/profile/me" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border-2 border-primary/20">
            {currentUser?.photoURL ? (
              <img src={currentUser.photoURL} alt="avatar" className="w-full h-full object-cover" />
            ) : (
              <span className="text-sm font-bold text-primary">
                {(userProfile?.displayName || currentUser?.displayName || 'U')[0].toUpperCase()}
              </span>
            )}
          </div>
          <span className="hidden lg:block text-sm font-medium text-text-primary max-w-[120px] truncate">
            {userProfile?.displayName || currentUser?.displayName || 'User'}
          </span>
        </Link>
      </div>
    </header>
  );
}
