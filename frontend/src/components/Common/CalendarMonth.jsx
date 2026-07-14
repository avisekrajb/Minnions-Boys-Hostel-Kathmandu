import React from 'react';
import { CalendarDays } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { COLORS } from '../../utils/constants';

const CalendarMonth = () => {
  const { dark } = useTheme();
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const monthName = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const today = now.getDate();

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;
  const borderColor = dark ? COLORS.borderDark : COLORS.borderLight;
  const bgColor = dark ? COLORS.cardDark : COLORS.cardLight;
  const textColor = dark ? COLORS.textDark : COLORS.textLight;

  // Get current month's events (static for demo)
  const getDayEvents = (day) => {
    // Demo events - you can replace with real data
    const events = {
      5: { type: 'payment', label: '💳 Payment Due' },
      10: { type: 'holiday', label: '🎉 Holiday' },
      15: { type: 'meeting', label: '📋 Meeting' },
      25: { type: 'maintenance', label: '🔧 Maintenance' },
    };
    return events[day] || null;
  };

  return (
    <div 
      className="rounded-2xl border p-4 sm:p-5"
      style={{ background: bgColor, borderColor: borderColor }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-sm font-bold" style={{ color: textColor }}>
          <CalendarDays size={15} style={{ color: COLORS.blue }} />
          {monthName}
        </div>
        <span className="text-[11px] font-semibold" style={{ color: muted }}>
          {daysInMonth} days this month
        </span>
      </div>
      
      <div 
        className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold mb-1"
        style={{ color: muted }}
      >
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <div key={i}>{d}</div>
        ))}
      </div>
      
      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          const event = d ? getDayEvents(d) : null;
          const isToday = d === today;
          
          return (
            <div
              key={i}
              className="relative h-7 sm:h-8 flex flex-col items-center justify-center rounded-lg text-[11px] font-semibold transition-all"
              style={{
                color: d ? (isToday ? '#fff' : textColor) : 'transparent',
                background: isToday ? COLORS.blue : 'transparent',
                cursor: d ? 'default' : 'default',
                borderRadius: isToday ? '8px' : '4px',
              }}
            >
              {d || ''}
              {event && (
                <span 
                  className="absolute -bottom-0.5 left-1/2 transform -translate-x-1/2 text-[6px]"
                  style={{ color: isToday ? '#fff' : COLORS.blue }}
                >
                  •
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-3 pt-2 border-t flex flex-wrap gap-2" style={{ borderColor: borderColor }}>
        <div className="flex items-center gap-1 text-[9px]" style={{ color: muted }}>
          <span style={{ color: COLORS.blue }}>●</span> Today
        </div>
        <div className="flex items-center gap-1 text-[9px]" style={{ color: muted }}>
          <span style={{ color: COLORS.red }}>●</span> Payment Due
        </div>
        <div className="flex items-center gap-1 text-[9px]" style={{ color: muted }}>
          <span style={{ color: COLORS.green }}>●</span> Holiday
        </div>
        <div className="flex items-center gap-1 text-[9px]" style={{ color: muted }}>
          <span style={{ color: COLORS.amber }}>●</span> Event
        </div>
      </div>
    </div>
  );
};

export default CalendarMonth;