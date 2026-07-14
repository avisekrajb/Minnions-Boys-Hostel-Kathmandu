import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, Clock, CheckCircle2, Droplet, Wifi, Sparkles, Lock,
  Camera, Zap, Pill, Shirt, BookOpen, Bed, ShowerHead, 
  UtensilsCrossed, Cookie, Soup, Egg
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { COLORS, ROOMS, SERVICES, MEALS, MENU_HIGHLIGHTS } from '../utils/constants';
import Carousel from '../components/Common/Carousel';
import ApplyModal from '../components/Modals/ApplyModal';

const HomePage = () => {
  const { user } = useApp();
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

  const goSection = (id) => {
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  return (
    <>
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-10 sm:pb-20">
        <Carousel />

        {/* Hero Section */}
        <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center mb-14 sm:mb-20">
          <div>
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              {[t('hero_tag1'), t('hero_tag2'), t('hero_tag3')].map((tag, idx) => (
                <span 
                  key={tag} 
                  className="px-2.5 py-1 rounded-full text-[10px] font-bold text-white"
                  style={{ background: [COLORS.red, COLORS.sky, COLORS.green][idx] }}
                >
                  {tag}
                </span>
              ))}
            </div>
            <h1 
              className="text-[28px] leading-[1.12] sm:text-5xl sm:leading-[1.05] font-extrabold mb-4"
              style={{ fontFamily: "'Poppins', sans-serif", color: textColor }}
            >
              {t('hero_title1')}<br />
              <span style={{ color: COLORS.blue }}>{t('hero_title2')}</span> {t('hero_title3')}
            </h1>
            <p className="text-sm sm:text-lg mb-6 max-w-md" style={{ color: muted }}>
              {t('hero_sub')}
            </p>
            <div className="flex flex-wrap gap-3">
              <button 
                onClick={() => goSection('home-services')} 
                className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-sm font-bold text-white shadow-md"
                style={{ background: COLORS.blue }}
              >
                {t('btn_services')}
              </button>
              <button 
                onClick={() => openApply(null)} 
                className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-sm font-bold border-2"
                style={{ borderColor: COLORS.pink, color: COLORS.pink }}
              >
                {t('btn_apply')}
              </button>
            </div>
          </div>

          {/* Why Residents Stay */}
          <div 
            className="rounded-[28px] border-2 p-5 sm:p-7"
            style={{ ...cardStyle, borderColor: COLORS.green }}
          >
            <div className="flex items-center gap-2 mb-4">
              <span 
                className="h-8 w-8 rounded-full flex items-center justify-center"
                style={{ background: COLORS.green }}
              >
                <CheckCircle2 size={16} color="#fff" />
              </span>
              <span 
                className="font-bold text-sm sm:text-base"
                style={{ fontFamily: "'Poppins', sans-serif", color: textColor }}
              >
                {t('why_title')}
              </span>
            </div>
            <ul className="space-y-3">
              {[
                [t('why1'), COLORS.red],
                [t('why2'), COLORS.blue],
                [t('why3'), COLORS.sky],
                [t('why4'), COLORS.pink],
              ].map(([text, color]) => (
                <li key={text} className="flex items-start gap-2.5 text-xs sm:text-sm">
                  <span 
                    className="mt-0.5 h-4 w-4 sm:h-5 sm:w-5 rounded-full flex items-center justify-center shrink-0 text-white text-[10px] font-bold"
                    style={{ background: color }}
                  >
                    ✓
                  </span>
                  <span style={{ color: textColor }}>{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Services */}
        <div id="home-services" className="mb-14 sm:mb-20 scroll-mt-24">
          <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: COLORS.pink }}>
            {t('services_eyebrow')}
          </span>
          <h2 
            className="text-xl sm:text-3xl font-extrabold mt-2 mb-6"
            style={{ fontFamily: "'Poppins', sans-serif", color: textColor }}
          >
            {t('services_title')}
          </h2>
          <div className="grid grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-4">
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
        </div>

        {/* Rooms & Pricing */}
        <div className="mb-14 sm:mb-20">
          <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: COLORS.blue }}>
            {t('rooms_eyebrow')}
          </span>
          <h2 
            className="text-xl sm:text-3xl font-extrabold mt-2 mb-2"
            style={{ fontFamily: "'Poppins', sans-serif", color: textColor }}
          >
            {t('rooms_title')}
          </h2>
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
        </div>

        {/* Meals */}
        <div>
          <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: COLORS.green }}>
            {t('meals_eyebrow')}
          </span>
          <h2 
            className="text-xl sm:text-3xl font-extrabold mt-2 mb-2"
            style={{ fontFamily: "'Poppins', sans-serif", color: textColor }}
          >
            {t('meals_title')}
          </h2>
          <p className="text-xs sm:text-sm mb-6 max-w-xl" style={{ color: muted }}>
            {t('meals_sub')}
          </p>

          <div className="grid sm:grid-cols-3 gap-3 sm:gap-5 mb-5">
            {MEALS.map((m) => {
              const Icon = m.icon;
              return (
                <div 
                  key={m.label} 
                  className="rounded-2xl border p-4 sm:p-5 flex items-center gap-3"
                  style={cardStyle}
                >
                  <span 
                    className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: `${m.color}22` }}
                  >
                    <Icon size={18} style={{ color: m.color }} />
                  </span>
                  <div>
                    <div className="text-sm font-bold" style={{ color: textColor }}>{m.label}</div>
                    <div className="text-[11px] flex items-center gap-1" style={{ color: muted }}>
                      <Clock size={11} />{m.time}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div 
            className="rounded-2xl border p-4 sm:p-6"
            style={cardStyle}
          >
            <div className="text-xs font-bold uppercase tracking-wide mb-3" style={{ color: muted }}>
              {t('menu_highlights')}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {MENU_HIGHLIGHTS.map((m) => {
                const Icon = m.icon;
                return (
                  <div key={m.label} className="flex items-center gap-2">
                    <span 
                      className="h-8 w-8 rounded-full flex items-center justify-center shrink-0"
                      style={{ background: `${m.color}22` }}
                    >
                      <Icon size={14} style={{ color: m.color }} />
                    </span>
                    <div>
                      <div className="text-xs font-bold leading-tight" style={{ color: textColor }}>{m.label}</div>
                      <div className="text-[10px]" style={{ color: muted }}>{m.freq}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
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

export default HomePage;