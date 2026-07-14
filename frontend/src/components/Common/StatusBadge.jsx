import React from 'react';
import { Hourglass, X, Clock, CheckCircle2, MapPin } from 'lucide-react';
import { REPLY_META, STAGE_META } from '../../utils/constants';

const iconMap = {
  Hourglass,
  X,
  Clock,
  CheckCircle2,
  MapPin,
};

const StatusBadge = ({ status, map = REPLY_META }) => {
  const meta = map[status] || Object.values(map)[0];
  const Icon = meta.icon ? iconMap[meta.icon] : CheckCircle2;

  return (
    <span 
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold text-white whitespace-nowrap"
      style={{ background: meta.color }}
    >
      <Icon size={12} />
      {meta.label}
    </span>
  );
};

export default StatusBadge;