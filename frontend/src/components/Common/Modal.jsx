import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { COLORS } from '../../utils/constants';

const Modal = ({ open, onClose, dark, children, labelledBy, wide }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
      const t = setTimeout(() => setMounted(true), 10);
      return () => {
        clearTimeout(t);
        document.body.style.overflow = '';
      };
    }
    setMounted(false);
  }, [open]);

  if (!open) return null;

  const borderColor = dark ? COLORS.borderDark : COLORS.borderLight;
  const bgColor = dark ? COLORS.cardDark : COLORS.cardLight;
  const textColor = dark ? COLORS.textDark : COLORS.textLight;
  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
    >
      <div 
        onClick={onClose} 
        className={`absolute inset-0 transition-opacity duration-300 ${mounted ? 'opacity-100' : 'opacity-0'}`}
        style={{ background: 'rgba(10,10,15,0.55)' }}
      />
      <div
        className={`relative w-full ${wide ? 'sm:w-[460px]' : 'sm:w-[400px]'} sm:max-w-[92vw] rounded-t-[28px] sm:rounded-[28px] shadow-2xl transition-all duration-300 ease-out border max-h-[88vh] overflow-y-auto`}
        style={{ 
          background: bgColor, 
          borderColor: borderColor,
          color: textColor,
          transform: mounted ? 'translateY(0)' : 'translateY(100%)',
          opacity: mounted ? 1 : 0,
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <div 
          className="mx-auto mt-2.5 h-1.5 w-12 rounded-full sm:hidden"
          style={{ background: dark ? '#3a3f4c' : '#DCDEE8' }}
        />
        {children}
      </div>
    </div>
  );
};

export default Modal;