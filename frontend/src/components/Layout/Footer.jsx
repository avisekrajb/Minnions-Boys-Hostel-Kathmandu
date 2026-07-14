import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { COLORS } from '../../utils/constants';

const Footer = () => {
  const { dark } = useTheme();
  const { t } = useLanguage();

  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;
  const borderColor = dark ? COLORS.borderDark : COLORS.borderLight;

  return (
    <footer 
      className="border-t"
      style={{ borderColor: borderColor }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 text-[10px] sm:text-xs flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-0" style={{ color: muted }}>
        <span>© {new Date().getFullYear()} Minion Boys Hostel. All rights reserved.</span>
        <span>🏠 Mid-Baneshwor, Ward 10, Kathmandu, Nepal</span>
        <span className="flex items-center gap-2">
          <span>Made with ❤️</span>
        </span>
      </div>
    </footer>
  );
};

export default Footer;