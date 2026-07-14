import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Home, Info, Wrench, Phone, Sun, Moon, User, LogOut, 
  ChevronDown, Languages, Users, ShieldCheck, LayoutDashboard,
  ClipboardList, Sparkles, CheckCircle2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { COLORS, NAV_LINKS } from '../../utils/constants';
import LoginModal from '../Modals/LoginModal';
import SignupModal from '../Modals/SignupModal';
import LogoutModal from '../Modals/LogoutModal';
import ForgotPasswordModal from '../Modals/ForgotPasswordModal';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, isAdmin } = useApp();
  const { dark, toggleDark } = useTheme();
  const { lang, setLang, t } = useLanguage();
  
  const [profileOpen, setProfileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  
  const profileRef = useRef(null);
  const langRef = useRef(null);

  useEffect(() => {
    function onClick(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangOpen(false);
      }
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const handleLogout = () => {
    logout();
    setLogoutOpen(false);
    navigate('/');
  };

  const textColor = dark ? COLORS.textDark : COLORS.textLight;
  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;
  const borderColor = dark ? COLORS.borderDark : COLORS.borderLight;

  // Map icon names to components for header nav
  const navIconMap = {
    'Home': Home,
    'Info': Info,
    'Wrench': Wrench,
    'Phone': Phone,
  };

  return (
    <>
      <header 
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur border-b transition-colors duration-300"
        style={{ 
          background: dark ? COLORS.headerDark : COLORS.headerLight,
          borderColor: borderColor,
        }}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between px-3.5 sm:px-6 py-2.5 sm:py-3.5">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <span 
              className="relative flex items-center justify-center h-8 w-8 sm:h-10 sm:w-10 rounded-2xl shrink-0"
              style={{ background: `conic-gradient(from 180deg, ${COLORS.red}, ${COLORS.pink}, ${COLORS.blue}, ${COLORS.sky}, ${COLORS.green}, ${COLORS.red})` }}
            >
              <span 
                className="h-[85%] w-[85%] rounded-xl flex items-center justify-center"
                style={{ background: dark ? COLORS.bgDark : '#fff' }}
              >
                <Users size={14} className="sm:hidden" style={{ color: COLORS.blue }} strokeWidth={2.5} />
                <Users size={18} className="hidden sm:block" style={{ color: COLORS.blue }} strokeWidth={2.5} />
              </span>
            </span>
            <span className="leading-tight text-left" style={{ fontFamily: "'Poppins', sans-serif" }}>
              <span className="block text-[13px] sm:text-lg font-bold tracking-tight" style={{ color: textColor }}>
                Minion Boys
              </span>
              <span className="block text-[9px] sm:text-[11px] font-bold tracking-[0.2em] uppercase" style={{ color: COLORS.pink }}>
                Hostel
              </span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-2 rounded-full border p-1.5" style={{ borderColor: borderColor }}>
            {NAV_LINKS.map((link) => {
              const IconComponent = navIconMap[link.icon] || Home;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.id}
                  to={link.path}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-colors"
                  style={{ 
                    background: isActive ? link.color : 'transparent', 
                    color: isActive ? '#fff' : muted 
                  }}
                >
                  <IconComponent size={15} />
                  {t(`nav_${link.id}`)}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Language Switcher */}
            <div className="relative" ref={langRef}>
              <button
                onClick={() => setLangOpen(!langOpen)}
                aria-label="Change language"
                className="flex items-center justify-center h-7 w-7 sm:h-9 sm:w-9 rounded-full border transition-colors"
                style={{ 
                  borderColor: borderColor, 
                  background: dark ? COLORS.cardDark : '#fff',
                  color: COLORS.sky 
                }}
              >
                <Languages size={14} className="sm:w-4 sm:h-4" />
              </button>
              {langOpen && (
                <div 
                  className="absolute right-0 mt-2 w-44 rounded-2xl border shadow-xl py-1.5 z-50"
                  style={{ 
                    background: dark ? COLORS.cardDark : COLORS.cardLight,
                    borderColor: borderColor,
                  }}
                >
                  <button
                    onClick={() => { setLang('en'); setLangOpen(false); }}
                    className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium"
                    style={{ color: textColor }}
                  >
                    English
                    {lang === 'en' && <CheckCircle2 size={14} style={{ color: COLORS.green }} />}
                  </button>
                  <button
                    onClick={() => { setLang('ne'); setLangOpen(false); }}
                    className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium"
                    style={{ color: textColor }}
                  >
                    नेपाली
                    {lang === 'ne' && <CheckCircle2 size={14} style={{ color: COLORS.green }} />}
                  </button>
                  {isAdmin && (
                    <p className="px-4 pt-1.5 text-[10px] leading-snug" style={{ color: muted }}>
                      Admin Dashboard always stays in English.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleDark}
              aria-label="Toggle dark mode"
              className="flex items-center justify-center h-7 w-7 sm:h-9 sm:w-9 rounded-full border transition-colors"
              style={{ 
                borderColor: borderColor, 
                background: dark ? COLORS.cardDark : '#fff',
                color: dark ? '#FBBF24' : COLORS.blue 
              }}
            >
              {dark ? <Sun size={14} className="sm:w-4 sm:h-4" /> : <Moon size={14} className="sm:w-4 sm:h-4" />}
            </button>

            {/* Profile */}
            <div className="relative" ref={profileRef}>
              {!user ? (
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center justify-center h-7 w-7 sm:h-9 sm:w-9 rounded-full border"
                  style={{ 
                    borderColor: borderColor, 
                    background: dark ? COLORS.cardDark : '#fff' 
                  }}
                >
                  <User size={14} className="sm:w-4 sm:h-4" style={{ color: COLORS.pink }} />
                </button>
              ) : (
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-1.5 rounded-full pl-1 pr-2 sm:pr-3 py-1 border"
                  style={{ borderColor: borderColor }}
                >
                  <span 
                    className="h-6 w-6 sm:h-7 sm:w-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white"
                    style={{ background: isAdmin ? COLORS.amber : COLORS.blue }}
                  >
                    {isAdmin ? <ShieldCheck size={13} /> : user.fullName?.charAt(0).toUpperCase() || '?'}
                  </span>
                  <span className="hidden sm:inline text-xs font-semibold max-w-[80px] truncate" style={{ color: textColor }}>
                    {user.fullName || 'User'}
                  </span>
                  <ChevronDown size={13} style={{ color: muted }} />
                </button>
              )}

              {profileOpen && (
                <div 
                  className="absolute right-0 mt-2 w-52 rounded-2xl border shadow-xl py-1.5 z-50"
                  style={{ 
                    background: dark ? COLORS.cardDark : COLORS.cardLight,
                    borderColor: borderColor,
                  }}
                >
                  {!user ? (
                    <>
                      <button 
                        onClick={() => { setLoginOpen(true); setProfileOpen(false); }} 
                        className="w-full text-left px-4 py-2.5 text-sm font-medium flex items-center gap-2"
                        style={{ color: textColor }}
                      >
                        <User size={14} style={{ color: COLORS.blue }} /> {t('login_title')}
                      </button>
                      <button 
                        onClick={() => { setSignupOpen(true); setProfileOpen(false); }} 
                        className="w-full text-left px-4 py-2.5 text-sm font-medium flex items-center gap-2"
                        style={{ color: textColor }}
                      >
                        <Sparkles size={14} style={{ color: COLORS.pink }} /> {t('signup_title')}
                      </button>
                    </>
                  ) : isAdmin ? (
                    <>
                      <Link 
                        to="/admin/dashboard" 
                        onClick={() => { setProfileOpen(false); }}
                        className="w-full text-left px-4 py-2.5 text-sm font-medium flex items-center gap-2"
                        style={{ color: textColor }}
                      >
                        <LayoutDashboard size={14} style={{ color: COLORS.amber }} /> Dashboard
                      </Link>
                      <div className="h-px my-1" style={{ background: borderColor }} />
                      <button 
                        onClick={() => { setLogoutOpen(true); setProfileOpen(false); }} 
                        className="w-full text-left px-4 py-2.5 text-sm font-semibold flex items-center gap-2"
                        style={{ color: COLORS.red }}
                      >
                        <LogOut size={14} /> Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link 
                        to="/profile" 
                        onClick={() => setProfileOpen(false)}
                        className="w-full text-left px-4 py-2.5 text-sm font-medium flex items-center gap-2"
                        style={{ color: textColor }}
                      >
                        <User size={14} style={{ color: COLORS.blue }} /> {t('myprofile_title')}
                      </Link>
                      <Link 
                        to="/mybooking" 
                        onClick={() => setProfileOpen(false)}
                        className="w-full text-left px-4 py-2.5 text-sm font-medium flex items-center gap-2"
                        style={{ color: textColor }}
                      >
                        <ClipboardList size={14} style={{ color: COLORS.green }} /> {t('mybooking_title')}
                      </Link>
                      <div className="h-px my-1" style={{ background: borderColor }} />
                      <button 
                        onClick={() => { setLogoutOpen(true); setProfileOpen(false); }} 
                        className="w-full text-left px-4 py-2.5 text-sm font-semibold flex items-center gap-2"
                        style={{ color: COLORS.red }}
                      >
                        <LogOut size={14} /> Logout
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Modals */}
      <LoginModal 
        open={loginOpen} 
        onClose={() => setLoginOpen(false)} 
        dark={dark}
        onSwitchToSignup={() => { setLoginOpen(false); setSignupOpen(true); }}
        onSwitchToForgot={() => { setLoginOpen(false); setForgotOpen(true); }}
      />
      <SignupModal 
        open={signupOpen} 
        onClose={() => setSignupOpen(false)} 
        dark={dark}
        onSwitchToLogin={() => { setSignupOpen(false); setLoginOpen(true); }}
      />
      <ForgotPasswordModal 
        open={forgotOpen} 
        onClose={() => setForgotOpen(false)} 
        dark={dark}
        onSwitchToLogin={() => { setForgotOpen(false); setLoginOpen(true); }}
      />
      <LogoutModal 
        open={logoutOpen} 
        onClose={() => setLogoutOpen(false)} 
        dark={dark}
        onConfirm={handleLogout}
      />
    </>
  );
};

export default Header;