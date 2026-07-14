import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { COLORS } from '../../utils/constants';

const Field = ({ 
  label, 
  type = 'text', 
  dark, 
  icon: Icon, 
  value, 
  onChange, 
  placeholder, 
  disabled,
  ...rest 
}) => {
  const [show, setShow] = useState(false);
  const isPw = type === 'password';
  
  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;
  const textColor = dark ? COLORS.textDark : COLORS.textLight;

  return (
    <div className="mb-4">
      <label 
        className="block text-[11px] font-semibold mb-1.5 tracking-wide uppercase"
        style={{ color: muted }}
      >
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <span 
            className="absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: muted }}
          >
            <Icon size={15} />
          </span>
        )}
        <input
          type={isPw ? (show ? 'text' : 'password') : type}
          className="w-full rounded-xl py-2.5 text-sm outline-none border transition-colors disabled:opacity-50"
          style={{ 
            paddingLeft: Icon ? '2.25rem' : '0.9rem', 
            paddingRight: isPw ? '2.25rem' : '0.9rem',
            background: dark ? COLORS.bgDark : '#F7F7FB',
            borderColor: dark ? COLORS.borderDark : COLORS.borderLight,
            color: textColor,
          }}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          {...rest}
        />
        {isPw && (
          <button
            type="button"
            onClick={() => setShow(!show)}
            className="absolute right-3 top-1/2 -translate-y-1/2"
            style={{ color: muted }}
            aria-label={show ? 'Hide password' : 'Show password'}
          >
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
    </div>
  );
};

export default Field;