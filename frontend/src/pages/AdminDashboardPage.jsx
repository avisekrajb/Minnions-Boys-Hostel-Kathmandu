import React, { useState, useEffect } from 'react';
import { 
  ClipboardList, Users, RotateCcw, Image, Home,
  AlertTriangle, UserPlus, Edit3, Trash2, Split, 
  ShieldCheck, Banknote, Camera, Upload, User as UserIcon,
  Phone, MapPin, UserCircle2, Cake, X
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { COLORS } from '../utils/constants';
import { 
  fmtNPR, fmtDate, roomTypeLabel,
  totalFeeFor, dueFor, cycleInfo, canConfirmStudent,
  STAGE_META, STAGE_ORDER, REPLY_META, REPLY_ORDER
} from '../utils/helpers';
import StatusBadge from '../components/Common/StatusBadge';
import Field from '../components/Common/Field';
import RoomTypePicker from '../components/Common/RoomTypePicker';
import GenderPicker from '../components/Common/GenderPicker';
import UploadChip from '../components/Common/UploadChip';
import EditApplicationModal from '../components/Modals/EditApplicationModal';
import EditStudentModal from '../components/Modals/EditStudentModal';
import BannerManager from '../components/Admin/BannerManager';
import AboutManager from '../components/Admin/AboutManager';
import AdminLayout from '../components/Admin/AdminLayout';

const AdminDashboardPage = () => {
  const { 
    user, 
    applications, 
    students, 
    pastStudents,
    fetchAllApplications,
    fetchStudents,
    fetchPastStudents,
    updateApplicationReply,
    splitApplication,
    deleteApplication,
    createStudent,
    updateStudentFees,
    updateStudentPaid,
    updateStudentStage,
    archiveStudent,
    restoreStudent,
    loading: appLoading,
  } = useApp();
  const { dark } = useTheme();
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState('applications');
  const [adminNotice, setAdminNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [studentForm, setStudentForm] = useState({
    fullName: '',
    address: '',
    email: '',
    phone: '',
    age: '',
    gender: 'Male',
    parentContact: '',
    roomType: 'single',
    photo: null,
    citFront: null,
    citBack: null,
  });
  const [feeEdits, setFeeEdits] = useState({});
  const [paidEdits, setPaidEdits] = useState({});
  const [editAppOpen, setEditAppOpen] = useState(false);
  const [editAppData, setEditAppData] = useState(null);
  const [editStudentOpen, setEditStudentOpen] = useState(false);
  const [editStudentData, setEditStudentData] = useState(null);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const textColor = dark ? COLORS.textDark : COLORS.textLight;
  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;
  const cardStyle = { 
    background: dark ? COLORS.cardDark : COLORS.cardLight, 
    borderColor: dark ? COLORS.borderDark : COLORS.borderLight 
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    await Promise.all([
      fetchAllApplications(),
      fetchStudents(),
      fetchPastStudents(),
    ]);
    setLoading(false);
  };

  // Get counts for sidebar
  const getCounts = () => ({
    applications: applications?.length || 0,
    students: students?.length || 0,
    past: pastStudents?.length || 0,
  });

  const updateStudentFormField = (field, value) => {
    setStudentForm(prev => ({ ...prev, [field]: value }));
  };

  const studentFormComplete = (f) => {
    return (
      f.fullName.trim() &&
      f.phone.trim() &&
      f.email.trim() &&
      f.address.trim() &&
      f.age.toString().trim() &&
      f.gender.trim() &&
      f.parentContact.trim() &&
      f.roomType.trim()
    );
  };

  const handleAddStudent = async () => {
    if (!studentFormComplete(studentForm)) {
      setAdminNotice('All fields are required to add a resident.');
      setTimeout(() => setAdminNotice(''), 4000);
      return;
    }

    setIsSubmitting(true);
    const result = await createStudent(studentForm);
    setIsSubmitting(false);
    
    if (result.success) {
      setStudentForm({
        fullName: '',
        address: '',
        email: '',
        phone: '',
        age: '',
        gender: 'Male',
        parentContact: '',
        roomType: 'single',
        photo: null,
        citFront: null,
        citBack: null,
      });
      setShowAddStudent(false);
      setAdminNotice('Resident profile added successfully!');
      setTimeout(() => setAdminNotice(''), 4000);
    }
  };

  const handleSplitApplication = async (id) => {
    const result = await splitApplication(id);
    if (result.success) {
      setAdminNotice(result.message || 'Split successfully');
      setTimeout(() => setAdminNotice(''), 4000);
      setActiveTab('students');
      await fetchStudents();
    }
  };

  const handleUpdateReply = async (id, status) => {
    await updateApplicationReply(id, status);
  };

  const handleUpdateFees = async (id) => {
    const edit = feeEdits[id];
    if (!edit) return;
    await updateStudentFees(id, {
      admissionFee: edit.admissionFee !== undefined && edit.admissionFee !== '' ? Number(edit.admissionFee) : undefined,
      monthlyFee: edit.monthlyFee !== undefined && edit.monthlyFee !== '' ? Number(edit.monthlyFee) : undefined,
    });
    setFeeEdits(prev => ({ ...prev, [id]: {} }));
  };

  const handleUpdatePaid = async (id) => {
    const raw = paidEdits[id];
    if (raw === undefined || raw === '') return;
    const val = Number(raw);
    if (Number.isNaN(val)) return;
    await updateStudentPaid(id, val);
    setPaidEdits(prev => ({ ...prev, [id]: '' }));
  };

  const handleUpdateStage = async (id, stage) => {
    const student = students.find(s => s._id === id);
    if (stage === 'confirmed' && student && !canConfirmStudent(student)) {
      setAdminNotice('Fill in all required fields and set both fees before confirming.');
      setTimeout(() => setAdminNotice(''), 4000);
      return;
    }
    await updateStudentStage(id, stage);
  };

  const handleArchiveStudent = async (id) => {
    if (window.confirm('Move this student to Past Students?')) {
      await archiveStudent(id);
    }
  };

  const handleRestoreStudent = async (id) => {
    await restoreStudent(id);
  };

  if (loading || appLoading) {
    return (
      <AdminLayout activeTab={activeTab} setActiveTab={setActiveTab}>
        <div className="text-center py-10" style={{ color: muted }}>Loading...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout activeTab={activeTab} setActiveTab={setActiveTab}>
      {/* Admin Notice */}
      {adminNotice && (
        <div 
          className="rounded-xl border p-3 mb-5 flex items-center gap-2 text-xs font-semibold"
          style={{ borderColor: COLORS.blue, color: COLORS.blue, background: `${COLORS.blue}11` }}
        >
          <AlertTriangle size={14} className="shrink-0" /> {adminNotice}
        </div>
      )}

      {/* Add Student Form */}
      {showAddStudent && activeTab === 'students' && (
        <div className="rounded-2xl border p-4 sm:p-6 mb-6" style={cardStyle}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span 
                className="h-8 w-8 rounded-full flex items-center justify-center"
                style={{ background: `${COLORS.blue}22` }}
              >
                <UserPlus size={16} style={{ color: COLORS.blue }} />
              </span>
              <span 
                className="font-bold text-sm sm:text-base"
                style={{ fontFamily: "'Poppins', sans-serif", color: textColor }}
              >
                Add Resident Directly
              </span>
            </div>
            <button 
              onClick={() => setShowAddStudent(false)}
              className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-black/5"
              style={{ color: muted }}
            >
              <X size={18} />
            </button>
          </div>
          
          <p className="text-[11px] mb-4" style={{ color: muted }}>
            All fields are required. New residents log in with email and default password: <b>123456</b>
          </p>

          <div className="grid sm:grid-cols-2 gap-x-4">
            <Field 
              label="Full Name" icon={UserIcon} placeholder="Resident's name" 
              dark={dark} value={studentForm.fullName} 
              onChange={(e) => updateStudentFormField('fullName', e.target.value)} 
            />
            <Field 
              label="Phone" type="tel" icon={Phone} placeholder="98XXXXXXXX" 
              dark={dark} value={studentForm.phone} 
              onChange={(e) => updateStudentFormField('phone', e.target.value)} 
            />
            <Field 
              label="Email" type="email" icon={UserCircle2} placeholder="resident@example.com" 
              dark={dark} value={studentForm.email} 
              onChange={(e) => updateStudentFormField('email', e.target.value)} 
            />
            <Field 
              label="Address" icon={MapPin} placeholder="Mid-Baneshwor, Ward 10" 
              dark={dark} value={studentForm.address} 
              onChange={(e) => updateStudentFormField('address', e.target.value)} 
            />
            <Field 
              label="Age" type="number" icon={Cake} placeholder="22" 
              dark={dark} value={studentForm.age} 
              onChange={(e) => updateStudentFormField('age', e.target.value)} 
            />
            <Field 
              label="Parent's Contact" type="tel" icon={Phone} placeholder="98XXXXXXXX" 
              dark={dark} value={studentForm.parentContact} 
              onChange={(e) => updateStudentFormField('parentContact', e.target.value)} 
            />
          </div>

          <GenderPicker 
            value={studentForm.gender} 
            onChange={(v) => updateStudentFormField('gender', v)} 
            dark={dark} textColor={textColor} 
          />
          <RoomTypePicker 
            value={studentForm.roomType} 
            onChange={(v) => updateStudentFormField('roomType', v)} 
            dark={dark} textColor={textColor} 
          />

          <div className="grid sm:grid-cols-3 gap-x-4">
            <UploadChip 
              label="Profile Photo" icon={Upload} 
              value={studentForm.photo} 
              onFile={(v) => updateStudentFormField('photo', v)} 
              dark={dark} 
            />
            <UploadChip 
              label="Citizenship — Front" icon={Camera} 
              value={studentForm.citFront} 
              onFile={(v) => updateStudentFormField('citFront', v)} 
              dark={dark} 
            />
            <UploadChip 
              label="Citizenship — Back" icon={Camera} 
              value={studentForm.citBack} 
              onFile={(v) => updateStudentFormField('citBack', v)} 
              dark={dark} 
            />
          </div>

          <button
            type="button"
            onClick={handleAddStudent}
            disabled={isSubmitting}
            className="w-full py-2.5 sm:py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-1.5 disabled:opacity-50"
            style={{ background: COLORS.green }}
          >
            <UserPlus size={15} /> 
            {isSubmitting ? 'Adding...' : 'Add Resident'}
          </button>
        </div>
      )}

      {/* Applications Tab */}
      {activeTab === 'applications' && (
        <>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold" style={{ color: textColor }}>
              Applications ({applications?.length || 0})
            </h3>
            <button
              onClick={() => setShowAddStudent(!showAddStudent)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white"
              style={{ background: COLORS.blue }}
            >
              <UserPlus size={16} />
              Add Resident
            </button>
          </div>

          {applications?.length === 0 ? (
            <div className="rounded-2xl border p-8 text-center" style={cardStyle}>
              <ClipboardList size={32} style={{ color: muted }} className="mx-auto mb-3" />
              <p className="text-sm" style={{ color: muted }}>No applications yet</p>
            </div>
          ) : (
            <div className="grid gap-3 sm:gap-4">
              {applications?.map((a) => (
                <div key={a._id} className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
                  <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
                    <div className="flex items-center gap-3">
                      <span 
                        className="h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
                        style={{ background: COLORS.blue }}
                      >
                        {a.name?.charAt(0).toUpperCase() || '?'}
                      </span>
                      <div>
                        <div className="text-sm font-bold" style={{ color: textColor }}>{a.name}</div>
                        <div className="text-[11px]" style={{ color: muted }}>
                          Applied {new Date(a.appliedOn).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={a.replyStatus} map={REPLY_META} />
                      <button 
                        onClick={() => { setEditAppData(a); setEditAppOpen(true); }}
                        className="h-7 w-7 rounded-full flex items-center justify-center border"
                        style={{ borderColor: dark ? COLORS.borderDark : COLORS.borderLight }}
                      >
                        <Edit3 size={12} style={{ color: COLORS.blue }} />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm('Delete this application?')) {
                            deleteApplication(a._id);
                          }
                        }}
                        className="h-7 w-7 rounded-full flex items-center justify-center border"
                        style={{ borderColor: COLORS.red }}
                      >
                        <Trash2 size={12} style={{ color: COLORS.red }} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs mb-4">
                    <div>
                      <div style={{ color: muted }} className="text-[10px] uppercase font-semibold">Room</div>
                      <div className="font-semibold" style={{ color: textColor }}>{roomTypeLabel(a.roomType)}</div>
                    </div>
                    <div>
                      <div style={{ color: muted }} className="text-[10px] uppercase font-semibold">Members</div>
                      <div className="font-semibold" style={{ color: textColor }}>{a.members}</div>
                    </div>
                    <div>
                      <div style={{ color: muted }} className="text-[10px] uppercase font-semibold">Phone</div>
                      <div className="font-semibold" style={{ color: textColor }}>{a.phone}</div>
                    </div>
                    <div>
                      <div style={{ color: muted }} className="text-[10px] uppercase font-semibold">Email</div>
                      <div className="font-semibold truncate" style={{ color: textColor }}>{a.email}</div>
                    </div>
                    <div className="col-span-2 sm:col-span-4">
                      <div style={{ color: muted }} className="text-[10px] uppercase font-semibold">Address</div>
                      <div className="font-semibold" style={{ color: textColor }}>{a.address || '—'}</div>
                    </div>
                  </div>

                  <div className="text-[10px] font-semibold uppercase tracking-wide mb-1.5" style={{ color: muted }}>
                    Reply to applicant
                  </div>
                  <div className="flex gap-2 flex-wrap mb-3">
                    {REPLY_ORDER.map((st) => {
                      const meta = REPLY_META[st];
                      const active = a.replyStatus === st;
                      return (
                        <button
                          key={st}
                          onClick={() => handleUpdateReply(a._id, st)}
                          className="flex-1 min-w-[100px] py-2 rounded-xl text-xs sm:text-sm font-bold border-2 transition-colors"
                          style={{ 
                            borderColor: meta.color, 
                            background: active ? meta.color : 'transparent', 
                            color: active ? '#fff' : meta.color 
                          }}
                        >
                          {meta.label}
                        </button>
                      );
                    })}
                  </div>

                  {a.members > 1 && !a.split && (
                    <button
                      onClick={() => handleSplitApplication(a._id)}
                      className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs sm:text-sm font-bold border-2"
                      style={{ borderColor: COLORS.pink, color: COLORS.pink }}
                    >
                      <Split size={14} /> 
                      Split into {a.members} member profiles
                    </button>
                  )}
                  {a.split && (
                    <div className="text-xs text-center" style={{ color: muted }}>
                      ✅ Split into {a.members} profiles
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Students Tab */}
      {activeTab === 'students' && (
        <>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold" style={{ color: textColor }}>
              Students ({students?.length || 0})
            </h3>
            <button
              onClick={() => setShowAddStudent(!showAddStudent)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white"
              style={{ background: COLORS.blue }}
            >
              <UserPlus size={16} />
              {showAddStudent ? 'Cancel' : 'Add Student'}
            </button>
          </div>

          {students?.length === 0 ? (
            <div className="rounded-2xl border p-8 text-center" style={cardStyle}>
              <Users size={32} style={{ color: muted }} className="mx-auto mb-3" />
              <p className="text-sm" style={{ color: muted }}>No students yet. Add one or split an application.</p>
            </div>
          ) : (
            <div className="grid gap-3 sm:gap-4">
              {students?.map((s) => {
                const info = cycleInfo(s);
                const eligible = canConfirmStudent(s);
                const fe = feeEdits[s._id] || {};
                return (
                  <div key={s._id} className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
                    <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
                      <div className="flex items-center gap-3">
                        {s.photo ? (
                          <img src={s.photo} alt={s.fullName} className="h-11 w-11 rounded-full object-cover shrink-0" />
                        ) : (
                          <span 
                            className="h-11 w-11 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
                            style={{ background: COLORS.blue }}
                          >
                            {(s.fullName || '?').charAt(0).toUpperCase()}
                          </span>
                        )}
                        <div>
                          <div className="text-sm font-bold" style={{ color: textColor }}>{s.fullName || 'Unnamed'}</div>
                          <div className="text-[11px]" style={{ color: muted }}>
                            Joined {fmtDate(s.joinedDate)} · {s.phone || 'no phone'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={s.stage} map={STAGE_META} />
                        <button 
                          onClick={() => { setEditStudentData(s); setEditStudentOpen(true); }}
                          className="h-8 w-8 rounded-full flex items-center justify-center border"
                          style={{ borderColor: dark ? COLORS.borderDark : COLORS.borderLight }}
                        >
                          <Edit3 size={13} style={{ color: COLORS.blue }} />
                        </button>
                        <button
                          onClick={() => handleArchiveStudent(s._id)}
                          className="h-8 w-8 rounded-full flex items-center justify-center border"
                          style={{ borderColor: COLORS.red }}
                        >
                          <Trash2 size={14} style={{ color: COLORS.red }} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs mb-3">
                      <div>
                        <div style={{ color: muted }} className="text-[10px] uppercase font-semibold">Email</div>
                        <div className="font-semibold truncate" style={{ color: textColor }}>{s.email || '—'}</div>
                      </div>
                      <div>
                        <div style={{ color: muted }} className="text-[10px] uppercase font-semibold">Age / Gender</div>
                        <div className="font-semibold" style={{ color: textColor }}>{s.age || '—'} {s.gender ? `· ${s.gender}` : ''}</div>
                      </div>
                      <div>
                        <div style={{ color: muted }} className="text-[10px] uppercase font-semibold">Parent Contact</div>
                        <div className="font-semibold" style={{ color: textColor }}>{s.parentContact || '—'}</div>
                      </div>
                      <div>
                        <div style={{ color: muted }} className="text-[10px] uppercase font-semibold">Room</div>
                        <div className="font-semibold" style={{ color: textColor }}>{roomTypeLabel(s.roomType)}</div>
                      </div>
                      <div className="col-span-2 sm:col-span-4">
                        <div style={{ color: muted }} className="text-[10px] uppercase font-semibold">Address</div>
                        <div className="font-semibold" style={{ color: textColor }}>{s.address || '—'}</div>
                      </div>
                    </div>

                    {(s.photo || s.citFront || s.citBack) && (
                      <div className="flex gap-2 mb-3">
                        {[
                          ['Photo', s.photo], 
                          ['Citizenship Front', s.citFront], 
                          ['Citizenship Back', s.citBack]
                        ].map(([lbl, src]) => 
                          src ? <img key={lbl} src={src} alt={lbl} className="h-12 w-12 rounded-lg object-cover border" style={{ borderColor: dark ? COLORS.borderDark : COLORS.borderLight }} /> : null
                        )}
                      </div>
                    )}

                    <div className="rounded-xl p-3 mb-3" style={{ background: dark ? COLORS.bgDark : '#F7F7FB' }}>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs mb-3">
                        <div>
                          <div style={{ color: muted }} className="text-[10px] uppercase font-semibold">Total Fee</div>
                          <div className="font-bold" style={{ color: textColor }}>{fmtNPR(totalFeeFor(s))}</div>
                        </div>
                        <div>
                          <div style={{ color: muted }} className="text-[10px] uppercase font-semibold">Paid</div>
                          <div className="font-bold" style={{ color: COLORS.green }}>{fmtNPR(s.paidAmount)}</div>
                        </div>
                        <div>
                          <div style={{ color: muted }} className="text-[10px] uppercase font-semibold">Due</div>
                          <div className="font-bold" style={{ color: dueFor(s) > 0 ? COLORS.red : COLORS.green }}>{fmtNPR(dueFor(s))}</div>
                        </div>
                        <div>
                          <div style={{ color: muted }} className="text-[10px] uppercase font-semibold">Pay By</div>
                          <div className="font-bold" style={{ color: textColor }}>{fmtDate(info.dueDate ? info.dueDate.toISOString() : null)}</div>
                        </div>
                        <div>
                          <div style={{ color: muted }} className="text-[10px] uppercase font-semibold">Next Due</div>
                          <div className="font-bold" style={{ color: textColor }}>{fmtDate(info.nextCycle ? info.nextCycle.toISOString() : null)}</div>
                        </div>
                        {info.fine > 0 && (
                          <div>
                            <div style={{ color: COLORS.red }} className="text-[10px] uppercase font-semibold">Late Fine</div>
                            <div className="font-bold" style={{ color: COLORS.red }}>{fmtNPR(info.fine)}</div>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2 mb-2">
                        <input
                          type="number"
                          placeholder={`Admission fee (${fmtNPR(s.admissionFee)})`}
                          value={fe.admissionFee ?? ''}
                          onChange={(e) => setFeeEdits(prev => ({ ...prev, [s._id]: { ...prev[s._id], admissionFee: e.target.value } }))}
                          className="rounded-xl py-2 px-3 text-xs sm:text-sm outline-none border"
                          style={{ 
                            background: dark ? COLORS.cardDark : '#fff', 
                            borderColor: dark ? COLORS.borderDark : COLORS.borderLight, 
                            color: textColor 
                          }}
                        />
                        <input
                          type="number"
                          placeholder={`Monthly fee (${fmtNPR(s.monthlyFee)})`}
                          value={fe.monthlyFee ?? ''}
                          onChange={(e) => setFeeEdits(prev => ({ ...prev, [s._id]: { ...prev[s._id], monthlyFee: e.target.value } }))}
                          className="rounded-xl py-2 px-3 text-xs sm:text-sm outline-none border"
                          style={{ 
                            background: dark ? COLORS.cardDark : '#fff', 
                            borderColor: dark ? COLORS.borderDark : COLORS.borderLight, 
                            color: textColor 
                          }}
                        />
                      </div>
                      <button 
                        onClick={() => handleUpdateFees(s._id)} 
                        className="w-full mb-2 py-2 rounded-xl text-xs sm:text-sm font-bold text-white"
                        style={{ background: COLORS.amber }}
                      >
                        Update Fees
                      </button>

                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="number"
                          placeholder="Update paid amount"
                          value={paidEdits[s._id] ?? ''}
                          onChange={(e) => setPaidEdits(prev => ({ ...prev, [s._id]: e.target.value }))}
                          className="flex-1 min-w-[140px] rounded-xl py-2 px-3 text-sm outline-none border"
                          style={{ 
                            background: dark ? COLORS.cardDark : '#fff', 
                            borderColor: dark ? COLORS.borderDark : COLORS.borderLight, 
                            color: textColor 
                          }}
                        />
                        <button 
                          onClick={() => handleUpdatePaid(s._id)} 
                          className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white"
                          style={{ background: COLORS.blue }}
                        >
                          Update Paid
                        </button>
                      </div>
                    </div>

                    <div className="text-[10px] font-semibold uppercase tracking-wide mb-1.5" style={{ color: muted }}>
                      Stage
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {STAGE_ORDER.map((st) => {
                        const meta = STAGE_META[st];
                        const active = s.stage === st;
                        const disabled = st === 'confirmed' && !eligible && !active;
                        return (
                          <button
                            key={st}
                            onClick={() => !disabled && handleUpdateStage(s._id, st)}
                            disabled={disabled}
                            className="flex-1 min-w-[100px] py-2 rounded-xl text-xs sm:text-sm font-bold border-2 transition-colors disabled:opacity-40"
                            style={{ 
                              borderColor: meta.color, 
                              background: active ? meta.color : 'transparent', 
                              color: active ? '#fff' : meta.color 
                            }}
                          >
                            {meta.label}
                          </button>
                        );
                      })}
                    </div>
                    {!eligible && s.stage !== 'confirmed' && (
                      <p className="text-[10px] mt-2" style={{ color: muted }}>
                        Fill age, gender, parent contact, room type, photos & set fees to enable 'Confirmed'.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Past Students Tab */}
      {activeTab === 'past' && (
        <>
          <h3 className="text-lg font-bold mb-4" style={{ color: textColor }}>
            Past Students ({pastStudents?.length || 0})
          </h3>
          {pastStudents?.length === 0 ? (
            <div className="rounded-2xl border p-8 text-center" style={cardStyle}>
              <RotateCcw size={32} style={{ color: muted }} className="mx-auto mb-3" />
              <p className="text-sm" style={{ color: muted }}>No past students</p>
            </div>
          ) : (
            <div className="grid gap-3 sm:gap-4">
              {pastStudents?.map((s) => (
                <div key={s._id} className="rounded-2xl border p-4 sm:p-5 opacity-80" style={cardStyle}>
                  <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
                    <div className="flex items-center gap-3">
                      {s.photo ? (
                        <img src={s.photo} alt={s.fullName} className="h-11 w-11 rounded-full object-cover shrink-0" />
                      ) : (
                        <span 
                          className="h-11 w-11 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
                          style={{ background: muted }}
                        >
                          {(s.fullName || '?').charAt(0).toUpperCase()}
                        </span>
                      )}
                      <div>
                        <div className="text-sm font-bold" style={{ color: textColor }}>{s.fullName || 'Unnamed'}</div>
                        <div className="text-[11px]" style={{ color: muted }}>
                          Joined {fmtDate(s.joinedDate)} · Moved out {fmtDate(s.archivedOn)}
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleRestoreStudent(s._id)} 
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-white"
                      style={{ background: COLORS.blue }}
                    >
                      <RotateCcw size={12} /> Restore
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div>
                      <div style={{ color: muted }} className="text-[10px] uppercase font-semibold">Phone</div>
                      <div className="font-semibold" style={{ color: textColor }}>{s.phone || '—'}</div>
                    </div>
                    <div>
                      <div style={{ color: muted }} className="text-[10px] uppercase font-semibold">Email</div>
                      <div className="font-semibold truncate" style={{ color: textColor }}>{s.email || '—'}</div>
                    </div>
                    <div>
                      <div style={{ color: muted }} className="text-[10px] uppercase font-semibold">Total Paid</div>
                      <div className="font-semibold" style={{ color: textColor }}>{fmtNPR(s.paidAmount)}</div>
                    </div>
                    <div>
                      <div style={{ color: muted }} className="text-[10px] uppercase font-semibold">Last Stage</div>
                      <div className="font-semibold capitalize" style={{ color: textColor }}>
                        {STAGE_META[s.stage] ? STAGE_META[s.stage].label : s.stage}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Banners Tab */}
      {activeTab === 'banners' && (
        <BannerManager dark={dark} />
      )}

      {/* About Tab */}
      {activeTab === 'about' && (
        <AboutManager dark={dark} />
      )}

      {/* Modals */}
      <EditApplicationModal
        open={editAppOpen}
        onClose={() => setEditAppOpen(false)}
        dark={dark}
        data={editAppData}
      />
      <EditStudentModal
        open={editStudentOpen}
        onClose={() => setEditStudentOpen(false)}
        dark={dark}
        data={editStudentData}
      />
    </AdminLayout>
  );
};

export default AdminDashboardPage;