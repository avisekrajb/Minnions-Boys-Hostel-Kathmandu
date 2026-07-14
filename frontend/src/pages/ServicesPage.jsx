import React, { useState } from 'react';
import { Users, Bed, ShowerHead } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { COLORS, SERVICES, ROOMS, ROOM_INCLUDED } from '../utils/constants';
import ApplyModal from '../components/Modals/ApplyModal';

const ServicesPage = () => {
  const { dark } = useTheme();
  const { t } = useLanguage();
  const [applyOpen, setApplyOpen] = useState(false);
  const [applyRoom, setApplyRoom] = useState(null);

  const textColor = dark ? COLORS.textDark : COLORS.textLight;
  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;
  const cardStyle = { 
    background: dark ? COLORS.cardDark : COLORS.cardLight, 
    borderColor: dark ? COLORS.borderDark : COLORS.borderLight 
  };

  const openApply = (room) => {
    setApplyRoom(room);
    setApplyOpen(true);
  };

  return (
    <>
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-16 pb-10 sm:pb-20">
        <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: COLORS.pink }}>
          {t('services_eyebrow')}
        </span>
        <h2 
          className="text-2xl sm:text-4xl font-extrabold mt-2 mb-6 sm:mb-8"
          style={{ fontFamily: "'Poppins', sans-serif", color: textColor }}
        >
          {t('services_title')}
        </h2>
        <div className="grid grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-4 mb-12 sm:mb-16">
          {SERVICES.map((s) => {
            const Icon = s.icon;
            return (
              <div 
                key={s.label} 
                className="rounded-2xl border p-3 sm:p-5 flex flex-col items-center text-center gap-1.5 sm:gap-2"
                style={cardStyle}
              >
                <span 
                  className="h-8 w-8 sm:h-11 sm:w-11 rounded-full flex items-center justify-center"
                  style={{ background: `${s.color}22` }}
                >
                  <Icon size={15} className="sm:w-5 sm:h-5" style={{ color: s.color }} />
                </span>
                <span className="text-[10px] sm:text-sm font-semibold leading-tight" style={{ color: textColor }}>
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>

        <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: COLORS.blue }}>
          {t('rooms_eyebrow')}
        </span>
        <h3 
          className="text-xl sm:text-3xl font-extrabold mt-2 mb-2"
          style={{ fontFamily: "'Poppins', sans-serif", color: textColor }}
        >
          {t('rooms_title')}
        </h3>
        <p className="text-xs sm:text-sm mb-6 max-w-xl" style={{ color: muted }}>
          {t('rooms_sub')}
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {ROOMS.map((r) => (
            <div 
              key={r.id} 
              className="relative rounded-2xl border-t-4 border p-4 sm:p-6 flex flex-col"
              style={{ ...cardStyle, borderTopColor: r.color }}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <Users size={13} style={{ color: muted }} />
                <span className="text-[11px] sm:text-xs font-medium" style={{ color: muted }}>
                  {r.people} {r.people === 1 ? 'person' : 'people'}
                </span>
              </div>
              <h4 
                className="text-sm sm:text-lg font-bold mb-3 sm:mb-4"
                style={{ fontFamily: "'Poppins', sans-serif", color: textColor }}
              >
                {r.title}
              </h4>
              <div className="mt-auto">
                <div 
                  className="text-xl sm:text-2xl font-extrabold"
                  style={{ fontFamily: "'IBM Plex Mono', monospace", color: r.color }}
                >
                  Rs {r.price.toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] sm:text-xs mb-4" style={{ color: muted }}>{r.per}</div>
                <button 
                  onClick={() => openApply(r)} 
                  className="w-full py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold text-white"
                  style={{ background: r.color }}
                >
                  {t('btn_apply')}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div 
          className="rounded-2xl border mt-6 sm:mt-8 p-4 sm:p-6 flex flex-wrap gap-4 sm:gap-8"
          style={cardStyle}
        >
          {ROOM_INCLUDED.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center gap-2 text-xs sm:text-sm font-medium" style={{ color: textColor }}>
                <Icon size={16} style={{ color: item.color }} />
                {item.label}
              </div>
            );
          })}
        </div>
      </section>

      <ApplyModal 
        open={applyOpen} 
        onClose={() => setApplyOpen(false)} 
        dark={dark}
        room={applyRoom}
      />
    </>
  );
};

export default ServicesPage;