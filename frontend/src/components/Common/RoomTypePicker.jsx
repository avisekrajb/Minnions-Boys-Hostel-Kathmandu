import React from 'react';
import { ROOM_TYPES } from '../../utils/constants';
import { COLORS } from '../../utils/constants';

const RoomTypePicker = ({ value, onChange, dark, textColor }) => {
  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;
  const borderColor = dark ? COLORS.borderDark : COLORS.borderLight;

  return (
    <div className="mb-5">
      <label 
        className="block text-[11px] font-semibold mb-2 tracking-wide uppercase"
        style={{ color: muted }}
      >
        Room Type
      </label>
      <div className="grid grid-cols-4 gap-2">
        {ROOM_TYPES.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => onChange(r.id)}
            className="py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors"
            style={{ 
              borderColor: value === r.id ? r.color : borderColor,
              background: value === r.id ? r.color : 'transparent',
              color: value === r.id ? '#fff' : textColor,
            }}
          >
            {r.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default RoomTypePicker;