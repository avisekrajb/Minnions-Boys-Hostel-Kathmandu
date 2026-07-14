import { COLORS, ROOM_TYPES, REPLY_META, REPLY_ORDER, REPLY_MESSAGES, STAGE_META, STAGE_ORDER, REQUIRED_FOR_CONFIRM } from './constants';

export const fmtNPR = (n) => {
  return 'Rs ' + (Number(n) || 0).toLocaleString('en-IN');
};

export const fmtDate = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', { 
    day: 'numeric', 
    month: 'short', 
    year: 'numeric' 
  });
};

export const todayStr = () => {
  return new Date().toLocaleDateString('en-US', { 
    day: 'numeric', 
    month: 'short', 
    year: 'numeric' 
  });
};

export const todayISO = () => {
  return new Date().toISOString().slice(0, 10);
};

export const daysLiving = (iso) => {
  if (!iso) return 0;
  const start = new Date(iso);
  const now = new Date();
  return Math.max(Math.round((now - start) / (1000 * 60 * 60 * 24)), 0);
};

export const monthsBilled = (iso) => {
  if (!iso) return 0;
  const start = new Date(iso);
  const now = new Date();
  let months = (now.getFullYear() - start.getFullYear()) * 12 + 
               (now.getMonth() - start.getMonth());
  if (now.getDate() < start.getDate()) months -= 1;
  return Math.max(months, 0) + 1;
};

export const cycleInfo = (student) => {
  if (!student || !student.joinedDate) {
    return { dueDate: null, nextCycle: null, fine: 0, lateDays: 0, isLate: false };
  }
  const joined = new Date(student.joinedDate);
  const now = new Date();
  let cycleStart = new Date(joined);
  
  while (true) {
    const next = new Date(cycleStart);
    next.setMonth(next.getMonth() + 1);
    if (next > now) break;
    cycleStart = next;
  }
  
  const dueDate = new Date(cycleStart);
  dueDate.setDate(dueDate.getDate() + 10);
  const nextCycle = new Date(cycleStart);
  nextCycle.setMonth(nextCycle.getMonth() + 1);

  const baseFeeOwed = (Number(student.admissionFee) || 0) + 
                      (Number(student.monthlyFee) || 0) * monthsBilled(student.joinedDate);
  const paid = Number(student.paidAmount) || 0;
  let fine = 0;
  let lateDays = 0;
  
  if (now > dueDate && paid < baseFeeOwed) {
    lateDays = Math.floor((now - dueDate) / (1000 * 60 * 60 * 24));
    fine = lateDays * 50;
  }
  
  return { cycleStart, dueDate, nextCycle, fine, lateDays, isLate: fine > 0 };
};

export const totalFeeFor = (student) => {
  const base = (Number(student.admissionFee) || 0) + 
               (Number(student.monthlyFee) || 0) * monthsBilled(student.joinedDate);
  const info = cycleInfo(student);
  return base + (info.fine || 0);
};

export const dueFor = (student) => {
  return Math.max(totalFeeFor(student) - (Number(student.paidAmount) || 0), 0);
};

export const canConfirmStudent = (student) => {
  if (!student) return false;
  const fieldsOk = REQUIRED_FOR_CONFIRM.every((f) => student[f] && String(student[f]).trim() !== '');
  return fieldsOk && Number(student.admissionFee) > 0 && Number(student.monthlyFee) > 0;
};

export const roomTypeLabel = (id) => {
  const r = ROOM_TYPES.find((r) => r.id === id);
  return r ? r.label + ' Room' : 'Not specified';
};

export const roomTypeColor = (id) => {
  const r = ROOM_TYPES.find((r) => r.id === id);
  return r ? r.color : COLORS.blue;
};

// Re-export constants from constants.js
export { REPLY_META, REPLY_ORDER, REPLY_MESSAGES, STAGE_META, STAGE_ORDER };