import React from 'react';
import { LogOut } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import Modal from '../Common/Modal';

const LogoutModal = ({ open, onClose, dark, onConfirm }) => {
  const { t } = useLanguage();

  return (
    <Modal open={open} onClose={onClose} dark={dark} labelledBy="logout-title">
      <div className="p-5 sm:p-7 pt-4 text-center">
        <span 
          className="mx-auto mb-3 h-12 w-12 rounded-full flex items-center justify-center"
          style={{ background: '#FF4D5E22' }}
        >
          <LogOut size={20} style={{ color: '#FF4D5E' }} />
        </span>
        <h3 
          id="logout-title" 
          className="text-lg font-bold mb-1.5"
          style={{ fontFamily: "'Poppins', sans-serif" }}
        >
          {t('logout_title')}
        </h3>
        <p className="text-xs sm:text-sm mb-6" style={{ color: dark ? '#9DA1B0' : '#6E7180' }}>
          {t('logout_sub')}
        </p>
        <div className="flex gap-3">
          <button 
            onClick={onClose} 
            className="flex-1 py-2.5 rounded-xl text-sm font-bold border"
            style={{ 
              borderColor: dark ? '#2A2E38' : '#E9E9F1', 
              color: dark ? '#F5F6FA' : '#151621' 
            }}
          >
            {t('logout_cancel')}
          </button>
          <button 
            onClick={onConfirm} 
            className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white"
            style={{ background: '#FF4D5E' }}
          >
            {t('logout_confirm')}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default LogoutModal;