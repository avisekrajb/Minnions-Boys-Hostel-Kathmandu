import React, { useRef } from 'react';
import { Upload, Camera } from 'lucide-react';
import { COLORS } from '../../utils/constants';

const UploadChip = ({ label, icon: Icon, value, onFile, dark }) => {
  const inputRef = useRef(null);
  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;
  const borderColor = dark ? COLORS.borderDark : COLORS.borderLight;

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onFile(reader.result);
    reader.readAsDataURL(file);
  };

  return (
    <div className="mb-4">
      <label 
        className="block text-[11px] font-semibold mb-1.5 tracking-wide uppercase"
        style={{ color: muted }}
      >
        {label}
      </label>
      <button
        type="button"
        onClick={() => inputRef.current && inputRef.current.click()}
        className="w-full rounded-xl border-2 border-dashed flex items-center gap-3 px-3.5 py-3 text-left"
        style={{ 
          borderColor: borderColor, 
          background: dark ? COLORS.bgDark : '#F7F7FB' 
        }}
      >
        {value ? (
          <img src={value} alt={label} className="h-10 w-10 rounded-lg object-cover shrink-0" />
        ) : (
          <span 
            className="h-10 w-10 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: `${COLORS.blue}22` }}
          >
            <Icon size={16} style={{ color: COLORS.blue }} />
          </span>
        )}
        <span className="text-xs font-semibold" style={{ color: muted }}>
          {value ? 'Replace image' : 'Tap to upload'}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
};

export default UploadChip;