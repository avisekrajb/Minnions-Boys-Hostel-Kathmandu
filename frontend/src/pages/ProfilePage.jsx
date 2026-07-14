import React, { useState, useEffect } from 'react';
import { User, Phone, MapPin, Camera, Edit3, Save, Banknote } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { COLORS } from '../utils/constants';
import { 
  fmtNPR, fmtDate, daysLiving, totalFeeFor, dueFor,
  cycleInfo, roomTypeLabel, STAGE_META 
} from '../utils/helpers';
import CalendarMonth from '../components/Common/CalendarMonth';
import StatusBadge from '../components/Common/StatusBadge';
import Field from '../components/Common/Field';
import api from '../api';

const ProfilePage = () => {
  const { user, setUser, updateProfile } = useApp();
  const { dark } = useTheme();
  const { t } = useLanguage();
  const [profileEditing, setProfileEditing] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profilePhone, setProfilePhone] = useState('');
  const [profileAddress, setProfileAddress] = useState('');
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const textColor = dark ? COLORS.textDark : COLORS.textLight;
  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;
  const cardStyle = { 
    background: dark ? COLORS.cardDark : COLORS.cardLight, 
    borderColor: dark ? COLORS.borderDark : COLORS.borderLight 
  };

  // Load user data from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setProfilePhone(parsedUser.phone || '');
        setProfileAddress(parsedUser.address || '');
      } catch (e) {
        console.error('Error parsing stored user:', e);
      }
    }
  }, []);

  // Update form fields when user changes
  useEffect(() => {
    if (user) {
      setProfilePhone(user.phone || '');
      setProfileAddress(user.address || '');
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchStudent();
    } else {
      // Try to load from localStorage
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setProfilePhone(parsedUser.phone || '');
          setProfileAddress(parsedUser.address || '');
          setLoading(false);
        } catch (e) {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    }
  }, [user]);

  const fetchStudent = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/students/me');
      setStudent(res.data);
    } catch (error) {
      console.error('Fetch student error:', error);
      if (error.response?.status === 401) {
        // User is authenticated but doesn't have a student profile
        setStudent(null);
      } else if (error.response?.status === 404) {
        setStudent(null);
      } else {
        setError('Failed to load profile data');
      }
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async () => {
    setLoading(true);
    const result = await updateProfile({ 
      phone: profilePhone, 
      address: profileAddress 
    });
    setLoading(false);
    if (result.success) {
      setProfileEditing(false);
      setProfileSaved(true);
      // Update the user in localStorage
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          parsedUser.phone = profilePhone;
          parsedUser.address = profileAddress;
          localStorage.setItem('user', JSON.stringify(parsedUser));
        } catch (e) {
          console.error('Error updating stored user:', e);
        }
      }
      setTimeout(() => setProfileSaved(false), 3000);
    }
  };

  const handleEditToggle = () => {
    setProfileEditing(true);
  };

  const handleCancelEdit = () => {
    // Reset to current user values
    if (user) {
      setProfilePhone(user.phone || '');
      setProfileAddress(user.address || '');
    }
    setProfileEditing(false);
  };

  const myCycleInfo = student ? cycleInfo(student) : null;

  if (loading) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 sm:pt-16 pb-10 sm:pb-20">
        <div className="text-center py-10" style={{ color: muted }}>
          <div className="animate-pulse">Loading...</div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 sm:pt-16 pb-10 sm:pb-20">
        <div className="text-center py-10">
          <p style={{ color: COLORS.red }}>{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 rounded-xl text-sm font-bold text-white"
            style={{ background: COLORS.blue }}
          >
            Retry
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 sm:pt-16 pb-10 sm:pb-20">
      <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: COLORS.blue }}>
        {t('myprofile_eyebrow')}
      </span>
      <h2 
        className="text-2xl sm:text-4xl font-extrabold mt-2 mb-6 sm:mb-8"
        style={{ fontFamily: "'Poppins', sans-serif", color: textColor }}
      >
        {t('myprofile_title')}
      </h2>

      {student && student.stage === 'confirmed' ? (
        // Confirmed resident - Full Profile
        <div className="rounded-2xl border p-5 sm:p-7" style={cardStyle}>
          <div className="flex items-center gap-3 mb-6">
            {student.photo ? (
              <img src={student.photo} alt={student.fullName} className="h-16 w-16 rounded-full object-cover" />
            ) : (
              <span 
                className="h-16 w-16 rounded-full flex items-center justify-center text-lg font-bold text-white"
                style={{ background: COLORS.blue }}
              >
                {student.fullName?.charAt(0).toUpperCase() || '?'}
              </span>
            )}
            <div>
              <div className="text-base font-bold" style={{ color: textColor }}>{student.fullName}</div>
              <div className="text-xs" style={{ color: muted }}>{student.email}</div>
              <div className="mt-1.5">
                <StatusBadge status={student.stage} map={STAGE_META} />
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 mb-6">
            {[
              ['Phone', student.phone || user?.phone || '—'],
              ['Address', student.address || user?.address || '—'],
              ['Age', student.age || '—'],
              ['Gender', student.gender || '—'],
              ["Parent's Contact", student.parentContact || '—'],
              ['Room Type', roomTypeLabel(student.roomType)],
              ['Admission Fee', fmtNPR(student.admissionFee)],
              ['Monthly Fee', fmtNPR(student.monthlyFee) + ' / mo'],
              ['Joined On', fmtDate(student.joinedDate)],
            ].map(([label, val]) => (
              <div key={label} className="rounded-xl border p-3" style={{ borderColor: dark ? COLORS.borderDark : COLORS.borderLight }}>
                <div className="text-[10px] font-semibold uppercase tracking-wide mb-0.5" style={{ color: muted }}>{label}</div>
                <div className="font-semibold text-sm capitalize" style={{ color: textColor }}>{val || '—'}</div>
              </div>
            ))}
          </div>

          <div className="text-[10px] font-semibold uppercase tracking-wide mb-2" style={{ color: muted }}>
            Documents on file
          </div>
          <div className="flex gap-3 flex-wrap">
            {[
              ['Photo', student.photo],
              ['Citizenship — Front', student.citFront],
              ['Citizenship — Back', student.citBack]
            ].map(([lbl, src]) => (
              <div key={lbl} className="text-center">
                {src ? (
                  <img src={src} alt={lbl} className="h-20 w-20 rounded-xl object-cover border mb-1" style={{ borderColor: dark ? COLORS.borderDark : COLORS.borderLight }} />
                ) : (
                  <div className="h-20 w-20 rounded-xl border-2 border-dashed flex items-center justify-center mb-1" style={{ borderColor: dark ? COLORS.borderDark : COLORS.borderLight }}>
                    <Camera size={16} style={{ color: muted }} />
                  </div>
                )}
                <div className="text-[10px] font-medium" style={{ color: muted }}>{lbl}</div>
              </div>
            ))}
          </div>
          <p className="text-[10px] mt-4" style={{ color: muted }}>
            This record is managed by Admin. Contact the hostel office to update any detail here.
          </p>
        </div>
      ) : student ? (
        // On file but not confirmed
        <div className="rounded-2xl border p-6 sm:p-7 text-center" style={cardStyle}>
          <span 
            className="mx-auto mb-3 h-12 w-12 rounded-full flex items-center justify-center"
            style={{ background: `${COLORS.sky}22` }}
          >
            <MapPin size={22} style={{ color: COLORS.sky }} />
          </span>
          <div className="mb-2">
            <StatusBadge status={student.stage} map={STAGE_META} />
          </div>
          <p className="text-sm" style={{ color: muted }}>
            Your profile is on file at Minion Boys Hostel. Full details will appear here once Admin confirms your room.
          </p>
        </div>
      ) : (
        // Regular user account with editable profile
        <div className="rounded-2xl border p-5 sm:p-7" style={cardStyle}>
          <div className="flex items-center gap-3 mb-6">
            <span 
              className="h-14 w-14 rounded-full flex items-center justify-center text-lg font-bold text-white"
              style={{ background: COLORS.blue }}
            >
              {user?.fullName?.charAt(0).toUpperCase() || '?'}
            </span>
            <div>
              <div className="text-base font-bold" style={{ color: textColor }}>{user?.fullName || 'User'}</div>
              <div className="text-xs" style={{ color: muted }}>{user?.email}</div>
            </div>
          </div>

          {profileEditing ? (
            // Edit Mode
            <div>
              <Field 
                label="Phone" 
                icon={Phone} 
                placeholder="98XXXXXXXX" 
                dark={dark} 
                value={profilePhone} 
                onChange={(e) => setProfilePhone(e.target.value)} 
              />
              <Field 
                label="Address" 
                icon={MapPin} 
                placeholder="Your address" 
                dark={dark} 
                value={profileAddress} 
                onChange={(e) => setProfileAddress(e.target.value)} 
              />
              <div className="flex gap-3 mt-2">
                <button 
                  onClick={saveProfile} 
                  disabled={loading}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-50"
                  style={{ background: COLORS.green }}
                >
                  <Save size={14} /> {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button 
                  onClick={handleCancelEdit} 
                  className="flex-1 py-2.5 rounded-xl text-sm font-bold border-2"
                  style={{ borderColor: dark ? COLORS.borderDark : COLORS.borderLight, color: textColor }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            // View Mode
            <div>
              <div className="grid sm:grid-cols-2 gap-3 mb-5">
                <div className="rounded-xl border p-3" style={{ borderColor: dark ? COLORS.borderDark : COLORS.borderLight }}>
                  <div className="text-[10px] font-semibold uppercase tracking-wide mb-0.5" style={{ color: muted }}>
                    <Phone size={12} className="inline mr-1" style={{ color: COLORS.blue }} />
                    Phone
                  </div>
                  <div className="font-semibold text-sm" style={{ color: textColor }}>
                    {profilePhone || 'Not added yet'}
                  </div>
                </div>
                <div className="rounded-xl border p-3" style={{ borderColor: dark ? COLORS.borderDark : COLORS.borderLight }}>
                  <div className="text-[10px] font-semibold uppercase tracking-wide mb-0.5" style={{ color: muted }}>
                    <MapPin size={12} className="inline mr-1" style={{ color: COLORS.green }} />
                    Address
                  </div>
                  <div className="font-semibold text-sm" style={{ color: textColor }}>
                    {profileAddress || 'Not added yet'}
                  </div>
                </div>
              </div>
              <button 
                onClick={handleEditToggle} 
                className="flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl text-sm font-bold text-white"
                style={{ background: COLORS.blue }}
              >
                <Edit3 size={14} /> Edit Profile
              </button>
            </div>
          )}
          {profileSaved && (
            <div className="mt-3 p-3 rounded-xl text-center text-sm font-semibold" style={{ background: '#22C55E22', color: COLORS.green }}>
              ✅ Profile saved successfully!
            </div>
          )}
        </div>
      )}

      {/* Hostel Stay + Fees - Only for confirmed residents */}
      {student && student.stage === 'confirmed' && myCycleInfo && (
        <div className="mt-5 sm:mt-6 grid sm:grid-cols-2 gap-4 sm:gap-5">
          <div className="rounded-2xl border p-5 sm:p-6" style={cardStyle}>
            <div className="text-xs font-bold uppercase tracking-wide mb-3 flex items-center gap-1.5" style={{ color: muted }}>
              <Banknote size={13} /> Hostel Stay & Fees
            </div>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span style={{ color: muted }}>Joined</span>
                <span className="font-semibold" style={{ color: textColor }}>{fmtDate(student.joinedDate)}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: muted }}>Confirmed</span>
                <span className="font-semibold" style={{ color: textColor }}>{fmtDate(student.confirmedDate)}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: muted }}>Days living</span>
                <span className="font-semibold" style={{ color: textColor }}>{daysLiving(student.joinedDate)} days</span>
              </div>
              <div className="h-px my-1" style={{ background: dark ? COLORS.borderDark : COLORS.borderLight }} />
              <div className="flex justify-between">
                <span style={{ color: muted }}>Pay by (this cycle)</span>
                <span className="font-semibold" style={{ color: textColor }}>{fmtDate(myCycleInfo.dueDate ? myCycleInfo.dueDate.toISOString() : null)}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: muted }}>Next month due / expires</span>
                <span className="font-semibold" style={{ color: textColor }}>{fmtDate(myCycleInfo.nextCycle ? myCycleInfo.nextCycle.toISOString() : null)}</span>
              </div>
              {myCycleInfo.fine > 0 && (
                <div className="flex justify-between">
                  <span style={{ color: COLORS.red }}>Late fine ({myCycleInfo.lateDays}d × Rs 50)</span>
                  <span className="font-bold" style={{ color: COLORS.red }}>{fmtNPR(myCycleInfo.fine)}</span>
                </div>
              )}
              <div className="h-px my-1" style={{ background: dark ? COLORS.borderDark : COLORS.borderLight }} />
              <div className="flex justify-between">
                <span style={{ color: muted }}>Total fees</span>
                <span className="font-semibold" style={{ color: textColor }}>{fmtNPR(totalFeeFor(student))}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: muted }}>Paid</span>
                <span className="font-semibold" style={{ color: COLORS.green }}>{fmtNPR(student.paidAmount || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: muted }}>Due</span>
                <span 
                  className="font-bold" 
                  style={{ color: dueFor(student) > 0 ? COLORS.red : COLORS.green }}
                >
                  {fmtNPR(dueFor(student))}
                </span>
              </div>
            </div>
            <p className="text-[10px] mt-3 leading-relaxed" style={{ color: muted }}>
              Pay your monthly fee within 10 days of your billing date to avoid a Rs 50/day late fee.
            </p>
          </div>
          <CalendarMonth dark={dark} />
        </div>
      )}
    </section>
  );
};

export default ProfilePage;