import React, { useState, useEffect } from 'react';
import { ClipboardList } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { COLORS } from '../utils/constants';
import { roomTypeLabel, REPLY_META, REPLY_MESSAGES } from '../utils/helpers';
import StatusBadge from '../components/Common/StatusBadge';
import ApplyModal from '../components/Modals/ApplyModal';

const MyBookingPage = () => {
  const { user, applications, fetchApplications } = useApp();
  const { dark } = useTheme();
  const { t } = useLanguage();
  const [applyOpen, setApplyOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const textColor = dark ? COLORS.textDark : COLORS.textLight;
  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;
  const cardStyle = { 
    background: dark ? COLORS.cardDark : COLORS.cardLight, 
    borderColor: dark ? COLORS.borderDark : COLORS.borderLight 
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    setLoading(true);
    await fetchApplications();
    setLoading(false);
  };

  const myApplications = applications || [];

  return (
    <>
      <section className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 sm:pt-16 pb-10 sm:pb-20">
        <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: COLORS.green }}>
          {t('mybooking_eyebrow')}
        </span>
        <h2 
          className="text-2xl sm:text-4xl font-extrabold mt-2 mb-6 sm:mb-8"
          style={{ fontFamily: "'Poppins', sans-serif", color: textColor }}
        >
          {t('mybooking_title')}
        </h2>

        {loading ? (
          <div className="text-center py-10" style={{ color: muted }}>
            Loading...
          </div>
        ) : myApplications.length > 0 ? (
          <div className="grid gap-3 sm:gap-4">
            {myApplications.map((a) => (
              <div key={a._id} className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
                <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
                  <div>
                    <div className="text-sm font-bold" style={{ color: textColor }}>
                      {roomTypeLabel(a.roomType)}
                    </div>
                    <div className="text-[11px]" style={{ color: muted }}>
                      Applied {new Date(a.appliedOn).toLocaleDateString()} · {a.members} {a.members === 1 ? 'member' : 'members'}
                    </div>
                  </div>
                  <StatusBadge status={a.replyStatus} map={REPLY_META} />
                </div>
                {a.replyStatus !== 'pending' && (
                  <div 
                    className="rounded-xl p-3 flex items-start gap-2 text-xs sm:text-sm font-semibold"
                    style={{ 
                      background: dark ? COLORS.bgDark : '#F7F7FB', 
                      color: REPLY_META[a.replyStatus]?.color || muted 
                    }}
                  >
                    <span className="shrink-0 mt-0.5" style={{ color: REPLY_META[a.replyStatus]?.color }}>
                      📝
                    </span>
                    {REPLY_MESSAGES[a.replyStatus] || 'Status updated'}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border p-8 text-center" style={cardStyle}>
            <span 
              className="mx-auto mb-3 h-12 w-12 rounded-full flex items-center justify-center"
              style={{ background: `${COLORS.pink}22` }}
            >
              <ClipboardList size={22} style={{ color: COLORS.pink }} />
            </span>
            <p className="text-sm mb-4" style={{ color: muted }}>
              {t('mybooking_empty')}
            </p>
            <button 
              onClick={() => setApplyOpen(true)} 
              className="px-5 py-2.5 rounded-full text-sm font-bold text-white"
              style={{ background: COLORS.pink }}
            >
              {t('btn_apply')}
            </button>
          </div>
        )}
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

export default MyBookingPage;