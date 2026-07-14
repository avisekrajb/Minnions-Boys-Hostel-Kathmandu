import React, { useState } from 'react';
import { UserCircle2, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import Modal from '../Common/Modal';
import Field from '../Common/Field';
import { useApp } from '../../context/AppContext';

const LoginModal = ({ open, onClose, dark, onSwitchToSignup, onSwitchToForgot }) => {
  const { t } = useLanguage();
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      onClose();
      setEmail('');
      setPassword('');
      setError('');
    } else {
      setError(result.error || 'Login failed. Please try again.');
    }
  };

  // Quick fill admin credentials
  const fillAdminCredentials = () => {
    setEmail('a@gmail.com');
    setPassword('123456');
  };

  return (
    <Modal open={open} onClose={onClose} dark={dark} labelledBy="login-title">
      <div className="p-5 sm:p-7 pt-3">
        <div className="flex items-center justify-between mb-4">
          <h3 
            id="login-title" 
            className="text-lg sm:text-xl font-bold"
            style={{ fontFamily: "'Poppins', sans-serif" }}
          >
            {t('login_title')}
          </h3>
          <button type="button" onClick={onClose} style={{ color: dark ? '#9DA1B0' : '#6E7180' }}>
            <X size={18} />
          </button>
        </div>
        
        {error && (
          <div className="mb-4 p-3 rounded-xl text-xs font-medium" style={{ background: '#FF4D5E22', color: '#FF4D5E' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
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
          <Field 
            label="Password" 
            type="password" 
            dark={dark} 
            placeholder="••••••••" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required
          />
          
          <div className="flex gap-2 mt-1 mb-3">
            <button 
              type="button" 
              onClick={fillAdminCredentials}
              className="text-[10px] font-medium px-2 py-1 rounded border"
              style={{ 
                borderColor: dark ? '#2A2E38' : '#E9E9F1',
                color: dark ? '#9DA1B0' : '#6E7180'
              }}
            >
              👑 Admin Login
            </button>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-2.5 sm:py-3 rounded-xl text-sm font-bold mt-1 text-white disabled:opacity-50"
            style={{ background: '#3B82F6' }}
          >
            {loading ? 'Logging in...' : t('login_btn')}
          </button>
        </form>
        
        <div className="text-center mt-3">
          <button 
            type="button" 
            className="text-[10px] font-medium"
            style={{ color: dark ? '#9DA1B0' : '#6E7180' }}
            onClick={onSwitchToForgot}
          >
            Forgot password?
          </button>
        </div>
        <p className="text-[10px] text-center mt-2" style={{ color: dark ? '#9DA1B0' : '#6E7180' }}>
          Admin: a@gmail.com / 123456
        </p>
        <p className="text-center text-xs mt-3" style={{ color: dark ? '#9DA1B0' : '#6E7180' }}>
          New here?{' '}
          <button 
            type="button" 
            className="font-bold" 
            style={{ color: '#EC4899' }} 
            onClick={onSwitchToSignup}
          >
            {t('signup_title')}
          </button>
        </p>
      </div>
    </Modal>
  );
};

export default LoginModal;