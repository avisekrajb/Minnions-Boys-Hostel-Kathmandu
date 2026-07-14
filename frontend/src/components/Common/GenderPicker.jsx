import React from 'react';
import { COLORS } from '../../utils/constants';

const GenderPicker = ({ value, onChange, dark, textColor }) => {
  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;
  const borderColor = dark ? COLORS.borderDark : COLORS.borderLight;

  return (
    <div className="mb-4">
      <label 
        className="block text-[11px] font-semibold mb-2 tracking-wide uppercase"
        style={{ color: muted }}
      >
        Gender
      </label>
      <div className="grid grid-cols-3 gap-2">
        {['Male', 'Female', 'Other'].map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => onChange(g)}
            className="py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors"
            style={{ 
              borderColor: value === g ? COLORS.blue : borderColor,
              background: value === g ? COLORS.blue : 'transparent',
              color: value === g ? '#fff' : textColor,
            }}
          >
            {g}
          </button>
        ))}
      </div>
    </div>
  );
};

export default GenderPicker;