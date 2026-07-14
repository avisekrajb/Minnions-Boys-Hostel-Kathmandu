import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, X, Edit2, Trash2, Plus, Check, AlertCircle,
  Image as ImageIcon, FileText, Users, BookOpen, Home,
  Award, Target, Eye, EyeOff, GripVertical
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { COLORS } from '../../utils/constants';
import api from '../../api';
import toast from 'react-hot-toast';

const AboutManager = ({ dark }) => {
  const [about, setAbout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    mission: '',
    vision: '',
    facilities: [],
    rulesText: '',
    aboutPhotos: [],
    rulesPhoto: '',
  });
  const [newFacility, setNewFacility] = useState('');
  const [tempAboutPhotos, setTempAboutPhotos] = useState([]);
  const [tempRulesPhoto, setTempRulesPhoto] = useState(null);
  const fileInputRef = useRef(null);
  const rulesFileInputRef = useRef(null);

  const textColor = dark ? COLORS.textDark : COLORS.textLight;
  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;
  const cardStyle = {
    background: dark ? COLORS.cardDark : COLORS.cardLight,
    borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
  };

  useEffect(() => {
    fetchAbout();
  }, []);

  const fetchAbout = async () => {
    try {
      setLoading(true);
      const res = await api.get('/about');
      setAbout(res.data);
      setFormData({
        title: res.data.title || '',
        description: res.data.description || '',
        mission: res.data.mission || '',
        vision: res.data.vision || '',
        facilities: res.data.facilities || [],
        rulesText: res.data.rulesText || '',
        aboutPhotos: res.data.aboutPhotos || [],
        rulesPhoto: res.data.rulesPhoto || '',
      });
      setTempAboutPhotos(res.data.aboutPhotos || []);
      setTempRulesPhoto(res.data.rulesPhoto || null);
    } catch (error) {
      console.error('Fetch about error:', error);
      toast.error('Failed to load about data');
    } finally {
      setLoading(false);
    }
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    if (tempAboutPhotos.length + files.length > 2) {
      toast.error('Maximum 2 photos allowed');
      return;
    }

    files.forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image too large. Max 5MB.');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        setTempAboutPhotos(prev => [...prev, event.target.result]);
        setFormData(prev => ({
          ...prev,
          aboutPhotos: [...prev.aboutPhotos, event.target.result]
        }));
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleRulesPhotoSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image too large. Max 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setTempRulesPhoto(event.target.result);
      setFormData(prev => ({
        ...prev,
        rulesPhoto: event.target.result
      }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const removeAboutPhoto = (index) => {
    setTempAboutPhotos(prev => prev.filter((_, i) => i !== index));
    setFormData(prev => ({
      ...prev,
      aboutPhotos: prev.aboutPhotos.filter((_, i) => i !== index)
    }));
  };

  const removeRulesPhoto = () => {
    setTempRulesPhoto(null);
    setFormData(prev => ({
      ...prev,
      rulesPhoto: ''
    }));
  };

  const addFacility = () => {
    if (newFacility.trim()) {
      setFormData(prev => ({
        ...prev,
        facilities: [...prev.facilities, newFacility.trim()]
      }));
      setNewFacility('');
    }
  };

  const removeFacility = (index) => {
    setFormData(prev => ({
      ...prev,
      facilities: prev.facilities.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        mission: formData.mission,
        vision: formData.vision,
        facilities: formData.facilities,
        rulesText: formData.rulesText,
        aboutPhotosData: formData.aboutPhotos,
        rulesPhotoData: formData.rulesPhoto,
      };

      const res = await api.put('/about', payload);
      setAbout(res.data);
      setIsEditing(false);
      toast.success('About Us updated successfully!');
      fetchAbout();
    } catch (error) {
      console.error('Submit error:', error);
      toast.error(error.response?.data?.message || 'Update failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const cancelEdit = () => {
    setIsEditing(false);
    // Reset to current data
    if (about) {
      setFormData({
        title: about.title || '',
        description: about.description || '',
        mission: about.mission || '',
        vision: about.vision || '',
        facilities: about.facilities || [],
        rulesText: about.rulesText || '',
        aboutPhotos: about.aboutPhotos || [],
        rulesPhoto: about.rulesPhoto || '',
      });
      setTempAboutPhotos(about.aboutPhotos || []);
      setTempRulesPhoto(about.rulesPhoto || null);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-10" style={{ color: muted }}>
        <div className="animate-pulse">Loading about page data...</div>
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className="rounded-2xl border p-4 sm:p-6" style={cardStyle}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold" style={{ color: textColor }}>
            <Edit2 size={20} className="inline mr-2" /> Edit About Us
          </h3>
          <button onClick={cancelEdit} style={{ color: muted }}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Title */}
          <div className="mb-4">
            <label className="block text-[11px] font-semibold mb-1.5" style={{ color: muted }}>
              Title
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              className="w-full rounded-xl py-2 px-3 text-sm outline-none border"
              style={{
                background: dark ? COLORS.bgDark : '#F7F7FB',
                borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
                color: textColor,
              }}
              placeholder="About Us Title"
            />
          </div>

          {/* Description */}
          <div className="mb-4">
            <label className="block text-[11px] font-semibold mb-1.5" style={{ color: muted }}>
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full rounded-xl py-2 px-3 text-sm outline-none border resize-y min-h-[100px]"
              style={{
                background: dark ? COLORS.bgDark : '#F7F7FB',
                borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
                color: textColor,
              }}
              placeholder="About Us description..."
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4 mb-4">
            {/* Mission */}
            <div>
              <label className="block text-[11px] font-semibold mb-1.5" style={{ color: muted }}>
                <Target size={14} className="inline mr-1" /> Mission
              </label>
              <textarea
                value={formData.mission}
                onChange={(e) => setFormData(prev => ({ ...prev, mission: e.target.value }))}
                className="w-full rounded-xl py-2 px-3 text-sm outline-none border resize-y min-h-[80px]"
                style={{
                  background: dark ? COLORS.bgDark : '#F7F7FB',
                  borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
                  color: textColor,
                }}
                placeholder="Our mission..."
              />
            </div>
            {/* Vision */}
            <div>
              <label className="block text-[11px] font-semibold mb-1.5" style={{ color: muted }}>
                <Award size={14} className="inline mr-1" /> Vision
              </label>
              <textarea
                value={formData.vision}
                onChange={(e) => setFormData(prev => ({ ...prev, vision: e.target.value }))}
                className="w-full rounded-xl py-2 px-3 text-sm outline-none border resize-y min-h-[80px]"
                style={{
                  background: dark ? COLORS.bgDark : '#F7F7FB',
                  borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
                  color: textColor,
                }}
                placeholder="Our vision..."
              />
            </div>
          </div>

          {/* Facilities */}
          <div className="mb-4">
            <label className="block text-[11px] font-semibold mb-1.5" style={{ color: muted }}>
              <Users size={14} className="inline mr-1" /> Facilities
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newFacility}
                onChange={(e) => setNewFacility(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addFacility()}
                className="flex-1 rounded-xl py-2 px-3 text-sm outline-none border"
                style={{
                  background: dark ? COLORS.bgDark : '#F7F7FB',
                  borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
                  color: textColor,
                }}
                placeholder="Add facility..."
              />
              <button
                type="button"
                onClick={addFacility}
                className="px-4 py-2 rounded-xl text-sm font-bold text-white"
                style={{ background: COLORS.blue }}
              >
                <Plus size={14} />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.facilities.map((facility, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border"
                  style={{
                    borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
                    background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                    color: textColor,
                  }}
                >
                  {facility}
                  <button
                    type="button"
                    onClick={() => removeFacility(index)}
                    className="hover:text-red-500"
                    style={{ color: muted }}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* About Photos (max 2) */}
          <div className="mb-4">
            <label className="block text-[11px] font-semibold mb-1.5" style={{ color: muted }}>
              <ImageIcon size={14} className="inline mr-1" /> About Photos ({tempAboutPhotos.length}/2)
            </label>
            <div className="grid grid-cols-2 gap-3">
              {tempAboutPhotos.map((photo, index) => (
                <div key={index} className="relative rounded-xl overflow-hidden border" style={{ borderColor: dark ? COLORS.borderDark : COLORS.borderLight }}>
                  <img src={photo} alt={`About ${index + 1}`} className="w-full h-32 object-cover" />
                  <button
                    type="button"
                    onClick={() => removeAboutPhoto(index)}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/70"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
              {tempAboutPhotos.length < 2 && (
                <div
                  className="border-2 border-dashed rounded-xl flex items-center justify-center h-32 cursor-pointer hover:bg-black/5 transition-colors"
                  style={{ borderColor: dark ? COLORS.borderDark : COLORS.borderLight }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="text-center">
                    <Upload size={24} style={{ color: muted }} className="mx-auto mb-1" />
                    <p className="text-[10px]" style={{ color: muted }}>Upload Photo</p>
                  </div>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleImageSelect}
              />
            </div>
          </div>

          {/* Rules & Regulations */}
          <div className="mb-4">
            <label className="block text-[11px] font-semibold mb-1.5" style={{ color: muted }}>
              <BookOpen size={14} className="inline mr-1" /> Rules & Regulations
            </label>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-semibold mb-1" style={{ color: muted }}>
                  Rules Photo (1 image)
                </label>
                {tempRulesPhoto ? (
                  <div className="relative rounded-xl overflow-hidden border" style={{ borderColor: dark ? COLORS.borderDark : COLORS.borderLight }}>
                    <img src={tempRulesPhoto} alt="Rules" className="w-full h-32 object-cover" />
                    <button
                      type="button"
                      onClick={removeRulesPhoto}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/70"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div
                    className="border-2 border-dashed rounded-xl flex items-center justify-center h-32 cursor-pointer hover:bg-black/5 transition-colors"
                    style={{ borderColor: dark ? COLORS.borderDark : COLORS.borderLight }}
                    onClick={() => rulesFileInputRef.current?.click()}
                  >
                    <div className="text-center">
                      <Upload size={24} style={{ color: muted }} className="mx-auto mb-1" />
                      <p className="text-[10px]" style={{ color: muted }}>Upload Rules Photo</p>
                    </div>
                  </div>
                )}
                <input
                  ref={rulesFileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleRulesPhotoSelect}
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold mb-1" style={{ color: muted }}>
                  Rules Text
                </label>
                <textarea
                  value={formData.rulesText}
                  onChange={(e) => setFormData(prev => ({ ...prev, rulesText: e.target.value }))}
                  className="w-full rounded-xl py-2 px-3 text-sm outline-none border resize-y min-h-[120px]"
                  style={{
                    background: dark ? COLORS.bgDark : '#F7F7FB',
                    borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
                    color: textColor,
                  }}
                  placeholder="Enter rules and regulations here..."
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-50"
              style={{ background: COLORS.blue }}
            >
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={cancelEdit}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold border"
              style={{
                borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
                color: muted,
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  }

  // View Mode
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold" style={{ color: textColor }}>
          <Home size={20} className="inline mr-2" /> About Us
        </h3>
        <button
          onClick={() => setIsEditing(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white"
          style={{ background: COLORS.blue }}
        >
          <Edit2 size={16} /> Edit
        </button>
      </div>

      <div className="space-y-4">
        {/* Title */}
        <div className="rounded-2xl border p-4" style={cardStyle}>
          <h4 className="text-xl font-bold" style={{ color: textColor }}>{about?.title || 'About Minion Boys Hostel'}</h4>
        </div>

        {/* Description */}
        <div className="rounded-2xl border p-4" style={cardStyle}>
          <p className="text-sm leading-relaxed" style={{ color: textColor }}>
            {about?.description || 'No description added yet.'}
          </p>
        </div>

        {/* Mission & Vision */}
        <div className="grid sm:grid-cols-2 gap-4">
          {about?.mission && (
            <div className="rounded-2xl border p-4" style={cardStyle}>
              <h5 className="text-sm font-bold mb-2" style={{ color: COLORS.blue }}>
                <Target size={16} className="inline mr-1" /> Mission
              </h5>
              <p className="text-xs" style={{ color: muted }}>{about.mission}</p>
            </div>
          )}
          {about?.vision && (
            <div className="rounded-2xl border p-4" style={cardStyle}>
              <h5 className="text-sm font-bold mb-2" style={{ color: COLORS.pink }}>
                <Award size={16} className="inline mr-1" /> Vision
              </h5>
              <p className="text-xs" style={{ color: muted }}>{about.vision}</p>
            </div>
          )}
        </div>

        {/* Facilities */}
        {about?.facilities?.length > 0 && (
          <div className="rounded-2xl border p-4" style={cardStyle}>
            <h5 className="text-sm font-bold mb-2" style={{ color: textColor }}>
              <Users size={16} className="inline mr-1" /> Facilities
            </h5>
            <div className="flex flex-wrap gap-2">
              {about.facilities.map((facility, index) => (
                <span
                  key={index}
                  className="px-3 py-1.5 rounded-full text-xs font-medium border"
                  style={{
                    borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
                    background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                    color: textColor,
                  }}
                >
                  {facility}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* About Photos */}
        {about?.aboutPhotos?.length > 0 && (
          <div className="rounded-2xl border p-4" style={cardStyle}>
            <h5 className="text-sm font-bold mb-2" style={{ color: textColor }}>
              <ImageIcon size={16} className="inline mr-1" /> About Us Photos
            </h5>
            <div className="grid grid-cols-2 gap-3">
              {about.aboutPhotos.map((photo, index) => (
                <img key={index} src={photo} alt={`About ${index + 1}`} className="rounded-xl w-full h-40 object-cover" />
              ))}
            </div>
          </div>
        )}

        {/* Rules & Regulations */}
        <div className="rounded-2xl border p-4" style={cardStyle}>
          <h5 className="text-sm font-bold mb-2" style={{ color: textColor }}>
            <BookOpen size={16} className="inline mr-1" /> Rules & Regulations
          </h5>
          <div className="grid sm:grid-cols-2 gap-4">
            {about?.rulesPhoto && (
              <img src={about.rulesPhoto} alt="Rules" className="rounded-xl w-full h-48 object-cover" />
            )}
            {about?.rulesText && (
              <div className="text-xs leading-relaxed" style={{ color: muted }}>
                {about.rulesText.split('\n').map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            )}
            {!about?.rulesPhoto && !about?.rulesText && (
              <p className="text-xs" style={{ color: muted }}>No rules added yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutManager;