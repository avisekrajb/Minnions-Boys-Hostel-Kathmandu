import React from 'react';
import { 
  LayoutDashboard, ClipboardList, Users, RotateCcw, 
  Image, Home, Settings, LogOut, ShieldCheck,
  Bell, ChevronDown, Menu, X, User as UserIcon,
  Sun, Moon, Languages
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { useApp } from '../../context/AppContext';
import { COLORS } from '../../utils/constants';

const AdminSidebar = ({ activeTab, setActiveTab, isOpen, setIsOpen, dark }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toggleDark } = useTheme();
  const { t, lang, setLang } = useLanguage();
  const { user, logout } = useApp();

  const textColor = dark ? COLORS.textDark : COLORS.textLight;
  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;
  const borderColor = dark ? COLORS.borderDark : COLORS.borderLight;
  const bgColor = dark ? COLORS.cardDark : COLORS.cardLight;

  const menuItems = [
    { id: 'applications', label: 'Applications', icon: ClipboardList, count: 0 },
    { id: 'students', label: 'Students', icon: Users, count: 0 },
    { id: 'past', label: 'Past Students', icon: RotateCcw, count: 0 },
    { id: 'banners', label: 'Banners', icon: Image, count: 0 },
    { id: 'about', label: 'About Us', icon: Home, count: 0 },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 md:hidden"
          style={{ background: 'rgba(0,0,0,0.5)' }}
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed top-0 left-0 z-50 h-full w-[280px] transition-transform duration-300 ease-in-out border-r ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0`}
        style={{ 
          background: bgColor,
          borderColor: borderColor,
          boxShadow: '0 0 40px rgba(0,0,0,0.05)',
        }}
      >
        {/* Logo */}
        <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: borderColor }}>
          <div className="flex items-center gap-2.5">
            <span 
              className="flex items-center justify-center h-10 w-10 rounded-xl shrink-0"
              style={{ 
                background: `conic-gradient(from 180deg, ${COLORS.red}, ${COLORS.pink}, ${COLORS.blue}, ${COLORS.sky}, ${COLORS.green}, ${COLORS.red})` 
              }}
            >
              <span 
                className="h-[85%] w-[85%] rounded-lg flex items-center justify-center"
                style={{ background: dark ? COLORS.bgDark : '#fff' }}
              >
                <ShieldCheck size={18} style={{ color: COLORS.blue }} />
              </span>
            </span>
            <div>
              <span className="block text-sm font-bold" style={{ fontFamily: "'Poppins', sans-serif", color: textColor }}>
                Minion Boys
              </span>
              <span className="block text-[9px] font-bold tracking-[0.2em] uppercase" style={{ color: COLORS.pink }}>
                Admin Panel
              </span>
            </div>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="md:hidden p-1 rounded-lg hover:bg-black/5"
            style={{ color: muted }}
          >
            <X size={20} />
          </button>
        </div>

        {/* User Profile */}
        <div className="p-4 border-b" style={{ borderColor: borderColor }}>
          <div className="flex items-center gap-3">
            <span 
              className="h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold text-white"
              style={{ background: COLORS.blue }}
            >
              {user?.fullName?.charAt(0).toUpperCase() || 'A'}
            </span>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold truncate" style={{ color: textColor }}>
                {user?.fullName || 'Admin'}
              </div>
              <div className="text-[10px] truncate" style={{ color: muted }}>
                {user?.email || 'a@gmail.com'}
              </div>
            </div>
            <span 
              className="text-[8px] font-bold px-2 py-0.5 rounded-full text-white"
              style={{ background: COLORS.amber }}
            >
              ADMIN
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3">
          <div className="text-[10px] font-semibold uppercase tracking-wider px-3 mb-3" style={{ color: muted }}>
            Main Menu
          </div>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 mb-1 ${
                  isActive ? 'shadow-sm' : ''
                }`}
                style={{
                  background: isActive ? dark ? 'rgba(59,130,246,0.15)' : 'rgba(59,130,246,0.08)' : 'transparent',
                  color: isActive ? COLORS.blue : muted,
                  borderLeft: isActive ? `3px solid ${COLORS.blue}` : '3px solid transparent',
                }}
              >
                <Icon size={18} style={{ color: isActive ? COLORS.blue : muted }} />
                <span className="flex-1 text-left">{item.label}</span>
                {item.count > 0 && (
                  <span 
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                    style={{ background: COLORS.red }}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}

          <div className="mt-4 pt-4 border-t" style={{ borderColor: borderColor }}>
            <div className="text-[10px] font-semibold uppercase tracking-wider px-3 mb-3" style={{ color: muted }}>
              Settings
            </div>
            
            {/* Theme Toggle */}
            <button
              onClick={toggleDark}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200"
              style={{ color: muted }}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
              <span>{dark ? 'Light Mode' : 'Dark Mode'}</span>
            </button>

            {/* Language Toggle */}
            <button
              onClick={() => setLang(lang === 'en' ? 'ne' : 'en')}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200"
              style={{ color: muted }}
            >
              <Languages size={18} />
              <span>{lang === 'en' ? 'नेपाली' : 'English'}</span>
            </button>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 mt-2"
              style={{ color: COLORS.red }}
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t text-center" style={{ borderColor: borderColor }}>
          <p className="text-[9px]" style={{ color: muted }}>
            © {new Date().getFullYear()} Minion Boys Hostel
          </p>
          <p className="text-[8px]" style={{ color: muted }}>
            v2.0 • All rights reserved
          </p>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;