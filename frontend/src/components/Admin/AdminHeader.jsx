import React, { useState, useRef, useEffect } from 'react';
import { 
  Menu, Bell, User, Search, ChevronDown, 
  ShieldCheck, LogOut, Settings, HelpCircle,
  X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';
import { COLORS } from '../../utils/constants';

const AdminHeader = ({ setIsSidebarOpen, dark }) => {
  const navigate = useNavigate();
  const { user, logout } = useApp();
  const [showProfile, setShowProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const profileRef = useRef(null);
  const notificationRef = useRef(null);

  const textColor = dark ? COLORS.textDark : COLORS.textLight;
  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;
  const borderColor = dark ? COLORS.borderDark : COLORS.borderLight;
  const bgColor = dark ? COLORS.cardDark : COLORS.cardLight;
  const headerBg = dark ? COLORS.headerDark : COLORS.headerLight;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfile(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const notifications = [
    { id: 1, title: 'New Application', message: 'Rohan Thapa applied for Single Room', time: '5 min ago', read: false },
    { id: 2, title: 'Payment Received', message: 'Rs 16,000 from Sujal Karki', time: '1 hour ago', read: false },
    { id: 3, title: 'Student Checked In', message: 'Aayush Rai confirmed room', time: '3 hours ago', read: true },
  ];

  return (
    <header 
      className="fixed top-0 right-0 left-0 z-30 md:left-[280px] backdrop-blur border-b transition-all duration-300"
      style={{ 
        background: headerBg,
        borderColor: borderColor,
      }}
    >
      <div className="flex items-center justify-between px-4 sm:px-6 h-16">
        {/* Left Section */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsSidebarOpen(prev => !prev)}
            className="md:hidden p-2 rounded-lg hover:bg-black/5"
            style={{ color: muted }}
          >
            <Menu size={22} />
          </button>
          
          {/* Search Bar */}
          <div className="hidden sm:flex items-center gap-2 rounded-xl border px-3 py-1.5" style={{ borderColor: borderColor }}>
            <Search size={16} style={{ color: muted }} />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent outline-none text-sm w-48"
              style={{ color: textColor }}
            />
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2">
          {/* Notifications */}
          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-lg hover:bg-black/5 transition-colors"
              style={{ color: muted }}
            >
              <Bell size={20} />
              <span 
                className="absolute top-1 right-1 h-2 w-2 rounded-full animate-pulse"
                style={{ background: COLORS.red }}
              />
            </button>
            {showNotifications && (
              <div 
                className="absolute right-0 mt-2 w-[340px] rounded-2xl border shadow-xl overflow-hidden"
                style={{ 
                  background: bgColor,
                  borderColor: borderColor,
                }}
              >
                <div className="flex items-center justify-between p-3 border-b" style={{ borderColor: borderColor }}>
                  <span className="text-sm font-bold" style={{ color: textColor }}>Notifications</span>
                  <button 
                    onClick={() => setShowNotifications(false)}
                    className="p-1 rounded-lg hover:bg-black/5"
                    style={{ color: muted }}
                  >
                    <X size={14} />
                  </button>
                </div>
                <div className="max-h-[300px] overflow-y-auto">
                  {notifications.map((notif) => (
                    <div 
                      key={notif.id} 
                      className={`p-3 border-b hover:bg-black/5 transition-colors ${!notif.read ? 'border-l-4' : ''}`}
                      style={{ 
                        borderColor: borderColor,
                        borderLeftColor: !notif.read ? COLORS.blue : 'transparent',
                      }}
                    >
                      <div className="flex items-start gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold" style={{ color: textColor }}>{notif.title}</p>
                          <p className="text-xs" style={{ color: muted }}>{notif.message}</p>
                          <p className="text-[10px] mt-1" style={{ color: muted }}>{notif.time}</p>
                        </div>
                        {!notif.read && (
                          <span className="h-2 w-2 rounded-full shrink-0 mt-1" style={{ background: COLORS.blue }} />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-2 text-center border-t" style={{ borderColor: borderColor }}>
                  <button className="text-xs font-medium" style={{ color: COLORS.blue }}>
                    View All
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Profile */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setShowProfile(!showProfile)}
              className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border hover:bg-black/5 transition-colors"
              style={{ borderColor: borderColor }}
            >
              <span 
                className="h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                style={{ background: COLORS.blue }}
              >
                {user?.fullName?.charAt(0).toUpperCase() || 'A'}
              </span>
              <span className="hidden sm:inline text-sm font-medium" style={{ color: textColor }}>
                {user?.fullName || 'Admin'}
              </span>
              <ChevronDown size={14} style={{ color: muted }} />
            </button>

            {showProfile && (
              <div 
                className="absolute right-0 mt-2 w-56 rounded-2xl border shadow-xl overflow-hidden"
                style={{ 
                  background: bgColor,
                  borderColor: borderColor,
                }}
              >
                <div className="p-3 border-b" style={{ borderColor: borderColor }}>
                  <div className="flex items-center gap-3">
                    <span 
                      className="h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold text-white"
                      style={{ background: COLORS.blue }}
                    >
                      {user?.fullName?.charAt(0).toUpperCase() || 'A'}
                    </span>
                    <div>
                      <div className="text-sm font-semibold" style={{ color: textColor }}>
                        {user?.fullName || 'Admin'}
                      </div>
                      <div className="text-[10px]" style={{ color: muted }}>
                        {user?.email || 'a@gmail.com'}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="p-1">
                  <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-black/5 transition-colors" style={{ color: textColor }}>
                    <User size={16} /> My Profile
                  </button>
                  <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-black/5 transition-colors" style={{ color: textColor }}>
                    <Settings size={16} /> Settings
                  </button>
                  <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-black/5 transition-colors" style={{ color: textColor }}>
                    <HelpCircle size={16} /> Help
                  </button>
                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-black/5 transition-colors"
                    style={{ color: COLORS.red }}
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;