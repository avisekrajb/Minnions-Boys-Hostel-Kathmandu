import React, { useState, useEffect } from 'react';
import { User, Phone, MapPin, UserCircle2, Cake, X, Upload, Camera } from 'lucide-react';
import Modal from '../Common/Modal';
import Field from '../Common/Field';
import RoomTypePicker from '../Common/RoomTypePicker';
import GenderPicker from '../Common/GenderPicker';
import UploadChip from '../Common/UploadChip';
import { useApp } from '../../context/AppContext';
import { COLORS } from '../../utils/constants';

const EditStudentModal = ({ open, onClose, dark, data }) => {
  const { updateStudent } = useApp();
  const [formData, setFormData] = useState({
    fullName: '',
    address: '',
    email: '',
    phone: '',
    age: '',
    gender: '',
    parentContact: '',
    roomType: '',
    photo: null,
    citFront: null,
    citBack: null,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (data && open) {
      setFormData({
        fullName: data.fullName || '',
        address: data.address || '',
        email: data.email || '',
        phone: data.phone || '',
        age: data.age || '',
        gender: data.gender || '',
        parentContact: data.parentContact || '',
        roomType: data.roomType || '',
        photo: data.photo || null,
        citFront: data.citFront || null,
        citBack: data.citBack || null,
      });
    }
  }, [data, open]);

  const handleSubmit = async () => {
    setLoading(true);
    const result = await updateStudent(data._id, formData);
    setLoading(false);
    if (result.success) {
      onClose();
    }
  };

  const textColor = dark ? COLORS.textDark : COLORS.textLight;
  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;

  return (
    <Modal open={open} onClose={onClose} dark={dark} labelledBy="editstudent-title" wide>
      <div className="p-5 sm:p-7 pt-3">
        <div className="flex items-center justify-between mb-4">
          <h3 
            id="editstudent-title" 
            className="text-lg sm:text-xl font-bold"
            style={{ fontFamily: "'Poppins', sans-serif", color: textColor }}
          >
            Edit Profile
          </h3>
          <button type="button" onClick={onClose} style={{ color: muted }}>
            <X size={18} />
          </button>
        </div>
        
        <div className="grid sm:grid-cols-2 gap-x-4">
          <Field 
            label="Full Name" 
            icon={User} 
            dark={dark} 
            value={formData.fullName} 
            onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))} 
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
          <Field 
            label="Address" 
            icon={MapPin} 
            dark={dark} 
            value={formData.address} 
            onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))} 
          />
          <Field 
            label="Age" 
            type="number" 
            icon={Cake} 
            dark={dark} 
            value={formData.age} 
            onChange={(e) => setFormData(prev => ({ ...prev, age: e.target.value }))} 
          />
          <Field 
            label="Parent's Contact" 
            type="tel" 
            icon={Phone} 
            dark={dark} 
            value={formData.parentContact} 
            onChange={(e) => setFormData(prev => ({ ...prev, parentContact: e.target.value }))} 
          />
        </div>
        
        <GenderPicker 
          value={formData.gender} 
          onChange={(v) => setFormData(prev => ({ ...prev, gender: v }))} 
          dark={dark} 
          textColor={textColor} 
        />
        <RoomTypePicker 
          value={formData.roomType} 
          onChange={(v) => setFormData(prev => ({ ...prev, roomType: v }))} 
          dark={dark} 
          textColor={textColor} 
        />
        
        <div className="grid sm:grid-cols-3 gap-x-4">
          <UploadChip 
            label="Profile Photo" 
            icon={Upload} 
            value={formData.photo} 
            onFile={(v) => setFormData(prev => ({ ...prev, photo: v }))} 
            dark={dark} 
          />
          <UploadChip 
            label="Citizenship — Front" 
            icon={Camera} 
            value={formData.citFront} 
            onFile={(v) => setFormData(prev => ({ ...prev, citFront: v }))} 
            dark={dark} 
          />
          <UploadChip 
            label="Citizenship — Back" 
            icon={Camera} 
            value={formData.citBack} 
            onFile={(v) => setFormData(prev => ({ ...prev, citBack: v }))} 
            dark={dark} 
          />
        </div>
        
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

export default EditStudentModal;