import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { 
  Coffee, BookOpen, MapPin, Compass, PenSquare, 
  User, Bookmark, Settings, LogOut, Sun, Moon, Sparkles, Bell, Shield, Menu, X 
} from 'lucide-react';
import { notificationService } from '../../services/api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, changeTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);
  const [notifDropdown, setNotifDropdown] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user, location.pathname]);

  const fetchNotifications = async () => {
    try {
      const res = await notificationService.getNotifications();
      if (res.success) {
        setNotifications(res.notifications || []);
        const unread = (res.notifications || []).filter(n => !n.is_read).length;
        setUnreadCount(unread);
      }
    } catch (err) {
      // Ignore background notification error
    }
  };

  const handleMarkNotificationsRead = async () => {
    try {
      await notificationService.markAsRead('all');
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    logout();
    setUserDropdown(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-cream-100/90 dark:bg-charcoal-900/90 sepia:bg-sepia-bg/90 backdrop-blur-md border-b border-sand-300/40 dark:border-charcoal-700/40 sepia:border-sepia-border transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-terracotta-500 to-sand-500 flex items-center justify-center text-white shadow-cozy group-hover:scale-105 transition-transform duration-300">
            <Coffee className="w-6 h-6" />
          </div>
          <div>
            <span className="font-serif text-2xl font-bold tracking-tight text-coffee-900 dark:text-cream-100 sepia:text-sepia-text">
              Kahaani
            </span>
            <span className="block text-[10px] uppercase tracking-widest text-terracotta-500 font-semibold -mt-1">
              Cozy Storytelling
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          <Link 
            to="/" 
            className={`flex items-center gap-2 text-sm font-medium transition-colors ${
              location.pathname === '/' ? 'text-terracotta-600 font-semibold' : 'text-charcoal-700 dark:text-cream-200 sepia:text-sepia-text hover:text-terracotta-500'
            }`}
          >
            <BookOpen className="w-4 h-4" /> Home
          </Link>

          <Link 
            to="/explore" 
            className={`flex items-center gap-2 text-sm font-medium transition-colors ${
              location.pathname === '/explore' ? 'text-terracotta-600 font-semibold' : 'text-charcoal-700 dark:text-cream-200 sepia:text-sepia-text hover:text-terracotta-500'
            }`}
          >
            <Compass className="w-4 h-4" /> Explore
          </Link>

          <Link 
            to="/map" 
            className={`flex items-center gap-2 text-sm font-medium transition-colors ${
              location.pathname === '/map' ? 'text-terracotta-600 font-semibold' : 'text-charcoal-700 dark:text-cream-200 sepia:text-sepia-text hover:text-terracotta-500'
            }`}
          >
            <MapPin className="w-4 h-4 text-terracotta-500" /> Story Map
          </Link>

          {user && (
            <Link 
              to="/create" 
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-terracotta-500 hover:bg-terracotta-700 text-white text-sm font-medium shadow-cozy hover:shadow-warm transition-all duration-300 transform hover:-translate-y-0.5"
            >
              <PenSquare className="w-4 h-4" /> Write Story
            </Link>
          )}
        </nav>

        {/* Right Section Controls */}
        <div className="hidden md:flex items-center gap-4">
          
          {/* Theme Selector Toggle */}
          <div className="flex items-center bg-beige-200 dark:bg-charcoal-800 sepia:bg-sepia-card p-1 rounded-full border border-sand-300 dark:border-charcoal-700">
            <button
              onClick={() => changeTheme('light')}
              title="Light Coffee Mode"
              className={`p-1.5 rounded-full text-xs font-medium transition-all ${
                theme === 'light' ? 'bg-cream-50 text-terracotta-600 shadow-sm' : 'text-charcoal-500 hover:text-charcoal-800'
              }`}
            >
              <Sun className="w-4 h-4" />
            </button>

            <button
              onClick={() => changeTheme('sepia')}
              title="Vintage Sepia Mode"
              className={`px-2 py-1 rounded-full text-xs font-serif font-bold transition-all ${
                theme === 'sepia' ? 'bg-sepia-accent text-white shadow-sm' : 'text-sepia-text hover:opacity-80'
              }`}
            >
              Sepia
            </button>

            <button
              onClick={() => changeTheme('dark')}
              title="Warm Dark Night Mode"
              className={`p-1.5 rounded-full text-xs font-medium transition-all ${
                theme === 'dark' ? 'bg-charcoal-900 text-sand-300 shadow-sm' : 'text-charcoal-500 hover:text-charcoal-800'
              }`}
            >
              <Moon className="w-4 h-4" />
            </button>
          </div>

          {/* User Logged In / Guest Options */}
          {user ? (
            <div className="flex items-center gap-3 relative">
              
              {/* Notifications Dropdown */}
              <div className="relative">
                <button
                  onClick={() => {
                    setNotifDropdown(!notifDropdown);
                    setUserDropdown(false);
                    if (!notifDropdown && unreadCount > 0) {
                      handleMarkNotificationsRead();
                    }
                  }}
                  className="p-2 rounded-full hover:bg-beige-200 dark:hover:bg-charcoal-800 relative transition-colors"
                >
                  <Bell className="w-5 h-5 text-charcoal-700 dark:text-cream-200" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-terracotta-500 animate-pulse" />
                  )}
                </button>

                {notifDropdown && (
                  <div className="absolute right-0 mt-3 w-80 rounded-2xl bg-cream-50 dark:bg-charcoal-800 sepia:bg-sepia-card border border-sand-300 dark:border-charcoal-700 shadow-cozy-lg py-3 z-50 animate-fadeIn">
                    <div className="px-4 py-2 border-b border-sand-200 dark:border-charcoal-700 flex justify-between items-center">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-coffee-900 dark:text-cream-100">
                        Notifications
                      </h4>
                      <span className="text-[10px] text-terracotta-600 font-semibold">{notifications.length} recent</span>
                    </div>

                    <div className="max-h-64 overflow-y-auto divide-y divide-sand-100 dark:divide-charcoal-700">
                      {notifications.length === 0 ? (
                        <p className="px-4 py-6 text-center text-xs text-charcoal-500">No new notifications yet.</p>
                      ) : (
                        notifications.map((n) => (
                          <div key={n.id} className="p-3 text-xs text-charcoal-700 dark:text-cream-200 hover:bg-beige-100 dark:hover:bg-charcoal-700/50 transition-colors">
                            <p>{n.message}</p>
                            <span className="text-[10px] text-charcoal-400 mt-1 block">
                              {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Avatar Menu Trigger */}
              <div className="relative">
                <button
                  onClick={() => {
                    setUserDropdown(!userDropdown);
                    setNotifDropdown(false);
                  }}
                  className="flex items-center gap-2 p-1 pl-2 rounded-full border border-sand-300 dark:border-charcoal-700 hover:border-terracotta-400 transition-all"
                >
                  <img
                    src={user.avatar || `https://api.dicebear.com/7.x/open-peeps/svg?seed=${user.username}`}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover bg-sand-300"
                  />
                  <span className="text-xs font-medium text-coffee-900 dark:text-cream-100 max-w-[90px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                </button>

                {userDropdown && (
                  <div className="absolute right-0 mt-3 w-56 rounded-2xl bg-cream-50 dark:bg-charcoal-800 sepia:bg-sepia-card border border-sand-300 dark:border-charcoal-700 shadow-cozy-lg py-2 z-50 animate-fadeIn">
                    <div className="px-4 py-3 border-b border-sand-200 dark:border-charcoal-700">
                      <p className="text-sm font-semibold text-coffee-900 dark:text-cream-100">{user.name}</p>
                      <p className="text-xs text-charcoal-500 truncate">@{user.username}</p>
                    </div>

                    <Link
                      to={`/user/${user.username}`}
                      onClick={() => setUserDropdown(false)}
                      className="flex items-center gap-3 px-4 py-2 text-xs text-charcoal-700 dark:text-cream-200 hover:bg-beige-100 dark:hover:bg-charcoal-700 transition-colors"
                    >
                      <User className="w-4 h-4 text-terracotta-500" /> My Profile
                    </Link>

                    <Link
                      to={`/user/${user.username}?tab=saved`}
                      onClick={() => setUserDropdown(false)}
                      className="flex items-center gap-3 px-4 py-2 text-xs text-charcoal-700 dark:text-cream-200 hover:bg-beige-100 dark:hover:bg-charcoal-700 transition-colors"
                    >
                      <Bookmark className="w-4 h-4 text-olive-500" /> Saved Bookmarks
                    </Link>

                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setUserDropdown(false)}
                        className="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-terracotta-600 hover:bg-terracotta-50 dark:hover:bg-charcoal-700 transition-colors"
                      >
                        <Shield className="w-4 h-4" /> Admin Dashboard
                      </Link>
                    )}

                    <div className="border-t border-sand-200 dark:border-charcoal-700 my-1"></div>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-charcoal-700 transition-colors text-left"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="text-xs font-medium text-coffee-900 dark:text-cream-100 hover:text-terracotta-600 px-3 py-2 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-full bg-coffee-700 hover:bg-coffee-900 text-white text-xs font-medium shadow-cozy transition-all"
              >
                Join Kahaani
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex md:hidden items-center gap-3">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 text-charcoal-700 dark:text-cream-100 focus:outline-none"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden bg-cream-50 dark:bg-charcoal-900 px-4 pt-2 pb-6 border-b border-sand-300 dark:border-charcoal-700 space-y-4">
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="block py-2 text-base font-medium text-coffee-900 dark:text-cream-100"
          >
            Home
          </Link>
          <Link
            to="/explore"
            onClick={() => setMenuOpen(false)}
            className="block py-2 text-base font-medium text-coffee-900 dark:text-cream-100"
          >
            Explore Stories
          </Link>
          <Link
            to="/map"
            onClick={() => setMenuOpen(false)}
            className="block py-2 text-base font-medium text-terracotta-600 font-semibold"
          >
            Interactive Story Map
          </Link>
          {user ? (
            <>
              <Link
                to="/create"
                onClick={() => setMenuOpen(false)}
                className="block py-2 text-base font-medium text-terracotta-600"
              >
                + Write New Story
              </Link>
              <Link
                to={`/user/${user.username}`}
                onClick={() => setMenuOpen(false)}
                className="block py-2 text-base font-medium text-coffee-900 dark:text-cream-100"
              >
                My Profile
              </Link>
              <button
                onClick={() => {
                  handleLogout();
                  setMenuOpen(false);
                }}
                className="block w-full text-left py-2 text-base font-medium text-red-600"
              >
                Sign Out
              </button>
            </>
          ) : (
            <div className="pt-4 border-t border-sand-200 flex gap-3">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center py-2 rounded-full border border-coffee-700 text-coffee-900 text-sm font-medium"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center py-2 rounded-full bg-coffee-700 text-white text-sm font-medium"
              >
                Join
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
