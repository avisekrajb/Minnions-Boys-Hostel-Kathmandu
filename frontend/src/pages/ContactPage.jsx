import React, { useState } from 'react';
import { Phone, Mail, MapPin } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { COLORS } from '../utils/constants';
import ApplyModal from '../components/Modals/ApplyModal';

const ContactPage = () => {
  const { dark } = useTheme();
  const { t } = useLanguage();
  const [applyOpen, setApplyOpen] = useState(false);

  const textColor = dark ? COLORS.textDark : COLORS.textLight;
  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;
  const cardStyle = { 
    background: dark ? COLORS.cardDark : COLORS.cardLight, 
    borderColor: dark ? COLORS.borderDark : COLORS.borderLight 
  };

  return (
    <>
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 sm:pt-16 pb-10 sm:pb-20">
        <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: COLORS.red }}>
          {t('contact_eyebrow')}
        </span>
        <h2 
          className="text-2xl sm:text-4xl font-extrabold mt-2 mb-6 sm:mb-8"
          style={{ fontFamily: "'Poppins', sans-serif", color: textColor }}
        >
          {t('contact_title')}
        </h2>
        <div className="rounded-2xl border p-5 sm:p-7 space-y-4" style={cardStyle}>
          <div>
            <div className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide" style={{ color: muted }}>
              <Phone size={14} className="inline mr-2" style={{ color: COLORS.blue }} />
              {t('contact_phone')}
            </div>
            <div className="text-sm sm:text-base font-semibold" style={{ color: textColor }}>
              +977-98XXXXXXXX
            </div>
          </div>
          <div>
            <div className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide" style={{ color: muted }}>
              <Mail size={14} className="inline mr-2" style={{ color: COLORS.pink }} />
              {t('contact_email')}
            </div>
            <div className="text-sm sm:text-base font-semibold" style={{ color: textColor }}>
              stay@minionboyshostel.com
            </div>
          </div>
          <div>
            <div className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide" style={{ color: muted }}>
              <MapPin size={14} className="inline mr-2" style={{ color: COLORS.green }} />
              {t('contact_address')}
            </div>
            <div className="text-sm sm:text-base font-semibold" style={{ color: textColor }}>
              {t('contact_address_val')}
            </div>
          </div>
          <button 
            onClick={() => setApplyOpen(true)} 
            className="mt-2 px-5 py-2.5 rounded-full text-sm font-bold text-white"
            style={{ background: COLORS.blue }}
          >
            {t('btn_apply')}
          </button>
        </div>
      </section>

      <ApplyModal 
        open={applyOpen} 
        onClose={() => setApplyOpen(false)} 
        dark={dark}
        room={null}
      />
    </>
  );
};

export default ContactPage;