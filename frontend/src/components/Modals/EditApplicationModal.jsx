import React, { useState, useEffect } from 'react';
import { User, Phone, MapPin, UserCircle2, X } from 'lucide-react';
import Modal from '../Common/Modal';
import Field from '../Common/Field';
import RoomTypePicker from '../Common/RoomTypePicker';
import { useApp } from '../../context/AppContext';
import { COLORS } from '../../utils/constants';

const EditApplicationModal = ({ open, onClose, dark, data }) => {
  const { updateApplication } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    email: '',
    members: 1,
    roomType: 'single',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (data && open) {
      setFormData({
        name: data.name || '',
        phone: data.phone || '',
        address: data.address || '',
        email: data.email || '',
        members: data.members || 1,
        roomType: data.roomType || 'single',
      });
    }
  }, [data, open]);

  const handleSubmit = async () => {
    if (!formData.name || !formData.phone) return;
    
    setLoading(true);
    const result = await updateApplication(data._id, formData);
    setLoading(false);
    
    if (result.success) {
      onClose();
    }
  };

  const textColor = dark ? COLORS.textDark : COLORS.textLight;
  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;

  return (
    <Modal open={open} onClose={onClose} dark={dark} labelledBy="editapp-title" wide>
      <div className="p-5 sm:p-7 pt-3">
        <div className="flex items-center justify-between mb-4">
          <h3 
            id="editapp-title" 
            className="text-lg sm:text-xl font-bold"
            style={{ fontFamily: "'Poppins', sans-serif", color: textColor }}
          >
            Edit Application
          </h3>
          <button type="button" onClick={onClose} style={{ color: muted }}>
            <X size={18} />
          </button>
        </div>
        <p className="text-[11px] mb-4" style={{ color: muted }}>
          Auto-filled from what the applicant submitted — update anything that needs correcting.
        </p>
        <Field 
          label="Full Name" 
          icon={User} 
          dark={dark} 
          value={formData.name} 
          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} 
        />
        <Field 
          label="Address" 
          icon={MapPin} 
          dark={dark} 
          value={formData.address} 
          onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))} 
        />
        <Field 
          label="Phone" 
          type="tel" 
          icon={Phone} 
          dark={dark} 
          value={formData.phone} 
          onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))} 
        />
        <Field 
          label="Email" 
          type="email" 
          icon={UserCircle2} 
          dark={dark} 
          value={formData.email} 
          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))} 
        />
        
        <div className="mb-5">
          <label 
            className="block text-[11px] font-semibold mb-2 tracking-wide uppercase"
            style={{ color: muted }}
          >
            Total Members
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
          disabled={loading}
          className="w-full py-2.5 sm:py-3 rounded-xl text-sm font-bold text-white disabled:opacity-50"
          style={{ background: '#3B82F6' }}
        >
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </Modal>
  );
};

export default EditApplicationModal;