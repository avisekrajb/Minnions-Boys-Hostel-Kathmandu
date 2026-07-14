import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Info, Wrench, Phone } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { COLORS, NAV_LINKS } from '../../utils/constants';

const MobileNav = () => {
  const { dark } = useTheme();
  const { t } = useLanguage();
  const location = useLocation();
  const [navHidden, setNavHidden] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY.current) < 8) return;
      if (y > lastY.current && y > 60) {
        setNavHidden(true);
      } else {
        setNavHidden(false);
      }
      lastY.current = y;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const borderColor = dark ? COLORS.borderDark : COLORS.borderLight;
  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;

  // Map icon strings to components
  const iconMap = {
    'Home': Home,
    'Info': Info,
    'Wrench': Wrench,
    'Phone': Phone,
  };

  return (
    <nav
      className="md:hidden fixed bottom-4 left-4 right-4 z-50 transition-transform duration-300"
      style={{ transform: navHidden ? 'translateY(140%)' : 'translateY(0)' }}
    >
      <div 
        className="flex items-center justify-between gap-1 rounded-full border shadow-xl px-1.5 py-1.5 backdrop-blur"
        style={{ 
          background: dark ? 'rgba(25,28,36,0.97)' : 'rgba(255,255,255,0.97)',
          borderColor: borderColor,
        }}
      >
        {NAV_LINKS.map((link) => {
          // Get the icon component from the map
          const IconComponent = iconMap[link.icon] || Home;
          const isActive = location.pathname === link.path;
          
          return (
            <Link
              key={link.id}
              to={link.path}
              className="flex items-center gap-1.5 rounded-full transition-all duration-300 overflow-hidden px-3.5 py-2.5"
              style={{ 
                background: isActive ? link.color : 'transparent',
              }}
            >
              <IconComponent 
                size={17} 
                color={isActive ? '#fff' : muted}
                strokeWidth={isActive ? 2.4 : 2}
              />
              <span 
                className="text-xs font-bold whitespace-nowrap transition-all duration-300 text-white"
                style={{ 
                  maxWidth: isActive ? '80px' : '0px', 
                  opacity: isActive ? 1 : 0,
                  overflow: 'hidden',
                }}
              >
                {isActive ? t(`nav_${link.id}`) : ''}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileNav;