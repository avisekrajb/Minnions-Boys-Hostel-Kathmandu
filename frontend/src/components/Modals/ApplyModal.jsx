import React, { useState, useEffect } from 'react';
import { User, Phone, MapPin, UserCircle2, X, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import Modal from '../Common/Modal';
import Field from '../Common/Field';
import RoomTypePicker from '../Common/RoomTypePicker';
import { useApp } from '../../context/AppContext';
import { COLORS } from '../../utils/constants';

const ApplyModal = ({ open, onClose, dark, room }) => {
  const { t } = useLanguage();
  const { user, createApplication } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    members: 1,
    roomType: room?.id || 'single',
  });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && user) {
      setFormData(prev => ({
        ...prev,
        name: user.fullName || '',
        phone: user.phone || '',
        address: user.address || '',
      }));
    }
    if (room) {
      setFormData(prev => ({ ...prev, roomType: room.id }));
    }
  }, [open, user, room]);

  useEffect(() => {
    if (!open) {
      setSent(false);
      setFormData({
        name: '',
        phone: '',
        address: '',
        members: 1,
        roomType: room?.id || 'single',
      });
    }
  }, [open, room]);

  const handleSubmit = async () => {
    if (!formData.name || !formData.phone) return;
    
    setLoading(true);
    const result = await createApplication(formData);
    setLoading(false);
    
    if (result.success) {
      setSent(true);
    }
  };

  const textColor = dark ? COLORS.textDark : COLORS.textLight;
  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;

  return (
    <Modal open={open} onClose={onClose} dark={dark} labelledBy="apply-title" wide>
      <div className="p-5 sm:p-7 pt-3">
        <div className="flex items-center justify-between mb-1">
          <h3 
            id="apply-title" 
            className="text-lg sm:text-xl font-bold"
            style={{ fontFamily: "'Poppins', sans-serif", color: textColor }}
          >
            {sent ? t('apply_sent') : t('apply_title')}
          </h3>
          <button type="button" onClick={onClose} style={{ color: muted }}>
            <X size={18} />
          </button>
        </div>

        {room && !sent && (
          <p className="text-xs mb-4" style={{ color: muted }}>
            Applying for <span style={{ color: room.color, fontWeight: 700 }}>{room.title}</span>
          </p>
        )}

        {sent ? (
          <div className="py-4 text-center">
            <span 
              className="mx-auto mb-3 h-14 w-14 rounded-full flex items-center justify-center"
              style={{ background: '#22C55E22' }}
            >
              <CheckCircle2 size={26} style={{ color: '#22C55E' }} />
            </span>
            <p className="text-sm mb-6" style={{ color: muted }}>
              {t('apply_sent_sub', { name: formData.name.split(' ')[0] || 'there' })}
            </p>
            <button 
              onClick={onClose} 
              className="w-full py-2.5 rounded-xl text-sm font-bold text-white"
              style={{ background: '#22C55E' }}
            >
              {t('apply_done')}
            </button>
          </div>
        ) : (
          <div className="mt-3">
            {!user && (
              <div className="mb-4 p-3 rounded-xl text-xs" style={{ background: '#F59E0B22', color: '#F59E0B' }}>
                Please login or sign up to apply. Your application will be linked to your account.
              </div>
            )}
            <Field 
              label={t('apply_name')} 
              icon={User} 
              placeholder="Your name" 
              dark={dark} 
              value={formData.name} 
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} 
              disabled={!!user?.fullName}
            />
            <Field 
              label={t('apply_email')} 
              type="email" 
              icon={UserCircle2} 
              dark={dark} 
              value={user?.email || ''} 
              disabled 
            />
            <Field 
              label={t('apply_phone')} 
              type="tel" 
              icon={Phone} 
              placeholder="98XXXXXXXX" 
              dark={dark} 
              value={formData.phone} 
              onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))} 
            />
            <Field 
              label={t('apply_address')} 
              icon={MapPin} 
              placeholder="Your current address" 
              dark={dark} 
              value={formData.address} 
              onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))} 
            />

            <div className="mb-5">
              <label 
                className="block text-[11px] font-semibold mb-2 tracking-wide uppercase"
                style={{ color: muted }}
              >
                {t('apply_members')}
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 4].map((n) => {
                  const colors = ['#FF4D5E', '#38BDF8', '#3B82F6', '#22C55E'];
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, members: n }))}
                      className="py-2.5 rounded-xl text-sm font-bold border transition-colors"
                      style={{ 
                        borderColor: formData.members === n ? colors[n-1] : dark ? '#2A2E38' : '#E9E9F1',
                        background: formData.members === n ? colors[n-1] : 'transparent',
                        color: formData.members === n ? '#fff' : textColor,
                      }}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
            </div>

            <RoomTypePicker 
              value={formData.roomType} 
              onChange={(v) => setFormData(prev => ({ ...prev, roomType: v }))} 
              dark={dark} 
              textColor={textColor} 
            />

            <button 
              type="button" 
              onClick={handleSubmit} 
              disabled={!formData.name || !formData.phone || loading}
              className="w-full py-2.5 sm:py-3 rounded-xl text-sm font-bold text-white disabled:opacity-40"
              style={{ background: '#22C55E' }}
            >
              {loading ? 'Submitting...' : t('apply_submit')}
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default ApplyModal;