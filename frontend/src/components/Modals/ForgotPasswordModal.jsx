import React, { useState } from 'react';
import { UserCircle2, X, Mail } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import Modal from '../Common/Modal';
import Field from '../Common/Field';
import axios from 'axios';
import toast from 'react-hot-toast';

const ForgotPasswordModal = ({ open, onClose, dark, onSwitchToLogin }) => {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API_URL}/auth/forgot-password`, { email });
      setSent(true);
      toast.success('Password reset email sent!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} dark={dark} labelledBy="forgot-title">
      <div className="p-5 sm:p-7 pt-3">
        <div className="flex items-center justify-between mb-4">
          <h3 
            id="forgot-title" 
            className="text-lg sm:text-xl font-bold"
            style={{ fontFamily: "'Poppins', sans-serif" }}
          >
            {t('forgot_title')}
          </h3>
          <button type="button" onClick={onClose} style={{ color: dark ? '#9DA1B0' : '#6E7180' }}>
            <X size={18} />
          </button>
        </div>

        {sent ? (
          <div className="text-center py-4">
            <span 
              className="mx-auto mb-3 h-12 w-12 rounded-full flex items-center justify-center"
              style={{ background: '#22C55E22' }}
            >
              <Mail size={22} style={{ color: '#22C55E' }} />
            </span>
            <p className="text-sm mb-4" style={{ color: dark ? '#F5F6FA' : '#151621' }}>
              Password reset link sent to <strong>{email}</strong>
            </p>
            <button 
              onClick={() => { setSent(false); setEmail(''); onSwitchToLogin(); }}
              className="w-full py-2.5 rounded-xl text-sm font-bold text-white"
              style={{ background: '#3B82F6' }}
            >
              {t('forgot_back')}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <p className="text-xs mb-4" style={{ color: dark ? '#9DA1B0' : '#6E7180' }}>
              {t('forgot_sub')}
            </p>
            <Field 
              label="Email" 
              type="email" 
              icon={UserCircle2} 
              placeholder="you@example.com" 
              dark={dark} 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required
            />
            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-2.5 sm:py-3 rounded-xl text-sm font-bold mt-1 text-white disabled:opacity-50"
              style={{ background: '#3B82F6' }}
            >
              {loading ? 'Sending...' : t('forgot_send')}
            </button>
            <p className="text-center text-xs mt-4" style={{ color: dark ? '#9DA1B0' : '#6E7180' }}>
              Remember your password?{' '}
              <button 
                type="button" 
                className="font-bold" 
                style={{ color: '#EC4899' }} 
                onClick={onSwitchToLogin}
              >
                {t('login_title')}
              </button>
            </p>
          </form>
        )}
      </div>
    </Modal>
  );
};

export default ForgotPasswordModal;