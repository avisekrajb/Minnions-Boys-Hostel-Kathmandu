import React, { useState } from 'react';
import { User, UserCircle2, X, Sparkles } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import Modal from '../Common/Modal';
import Field from '../Common/Field';
import { useApp } from '../../context/AppContext';

const SignupModal = ({ open, onClose, dark, onSwitchToLogin }) => {
  const { t } = useLanguage();
  const { register } = useApp();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    address: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(formData.email)) newErrors.email = 'Valid email is required';
    if (!formData.password.trim()) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    setLoading(true);
    const result = await register(formData);
    setLoading(false);
    if (result.success) {
      onClose();
      setFormData({ fullName: '', email: '', password: '', phone: '', address: '' });
    }
  };

  return (
    <Modal open={open} onClose={onClose} dark={dark} labelledBy="signup-title" wide>
      <div className="p-5 sm:p-7 pt-3">
        <div className="flex items-center justify-between mb-4">
          <h3 
            id="signup-title" 
            className="text-lg sm:text-xl font-bold"
            style={{ fontFamily: "'Poppins', sans-serif" }}
          >
            {t('signup_title')}
          </h3>
          <button type="button" onClick={onClose} style={{ color: dark ? '#9DA1B0' : '#6E7180' }}>
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <Field 
              label="Full Name" 
              icon={User} 
              placeholder="Your name" 
              dark={dark} 
              name="fullName"
              value={formData.fullName} 
              onChange={handleChange} 
              required
            />
            {errors.fullName && (
              <p className="text-[10px] mt-1" style={{ color: '#FF4D5E' }}>{errors.fullName}</p>
            )}
          </div>
          <div className="mb-4">
            <Field 
              label="Email" 
              type="email" 
              icon={UserCircle2} 
              placeholder="you@example.com" 
              dark={dark} 
              name="email"
              value={formData.email} 
              onChange={handleChange} 
              required
            />
            {errors.email && (
              <p className="text-[10px] mt-1" style={{ color: '#FF4D5E' }}>{errors.email}</p>
            )}
          </div>
          <div className="mb-4">
            <Field 
              label="Password" 
              type="password" 
              dark={dark} 
              placeholder="•••••••• (min 6 chars)" 
              name="password"
              value={formData.password} 
              onChange={handleChange} 
              required
            />
            {errors.password && (
              <p className="text-[10px] mt-1" style={{ color: '#FF4D5E' }}>{errors.password}</p>
            )}
          </div>
          <Field 
            label="Phone" 
            type="tel" 
            icon={Sparkles} 
            placeholder="98XXXXXXXX" 
            dark={dark} 
            name="phone"
            value={formData.phone} 
            onChange={handleChange} 
          />
          <Field 
            label="Address" 
            icon={User} 
            placeholder="Your address" 
            dark={dark} 
            name="address"
            value={formData.address} 
            onChange={handleChange} 
          />
          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-2.5 sm:py-3 rounded-xl text-sm font-bold mt-1 text-white disabled:opacity-50"
            style={{ background: '#EC4899' }}
          >
            {loading ? 'Creating account...' : t('signup_btn')}
          </button>
        </form>
        <p className="text-center text-xs mt-4" style={{ color: dark ? '#9DA1B0' : '#6E7180' }}>
          Already a resident?{' '}
          <button 
            type="button" 
            className="font-bold" 
            style={{ color: '#3B82F6' }} 
            onClick={onSwitchToLogin}
          >
            {t('login_title')}
          </button>
        </p>
      </div>
    </Modal>
  );
};

export default SignupModal;