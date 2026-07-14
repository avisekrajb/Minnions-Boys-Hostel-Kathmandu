import React, { useState, useEffect } from 'react';
import { 
  Users, Target, Award, Image as ImageIcon, BookOpen, CheckCircle,
  Shield, Heart, Star, Building, Wifi, Coffee, Clock, DollarSign,
  MapPin, Phone, Mail, Globe, ChevronRight, Quote
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { COLORS } from '../utils/constants';
import api from '../api';

const AboutPage = () => {
  const { dark } = useTheme();
  const { t } = useLanguage();
  const [about, setAbout] = useState(null);
  const [loading, setLoading] = useState(true);

  const textColor = dark ? COLORS.textDark : COLORS.textLight;
  const muted = dark ? COLORS.mutedDark : COLORS.mutedLight;
  const cardStyle = { 
    background: dark ? COLORS.cardDark : COLORS.cardLight, 
    borderColor: dark ? COLORS.borderDark : COLORS.borderLight 
  };

  useEffect(() => {
    fetchAbout();
  }, []);

  const fetchAbout = async () => {
    try {
      const res = await api.get('/about');
      setAbout(res.data);
    } catch (error) {
      console.error('Fetch about error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-16 pb-10 sm:pb-20">
        <div className="text-center py-10" style={{ color: muted }}>
          <div className="animate-pulse">Loading...</div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-16 pb-10 sm:pb-20">
      {/* Title Section - Simple header without banner */}
      <div className="mb-12">
        <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: COLORS.green }}>
          {t('about_eyebrow')}
        </span>
        <h1 
          className="text-3xl sm:text-5xl font-extrabold mt-2"
          style={{ fontFamily: "'Poppins', sans-serif", color: textColor }}
        >
          {about?.title || 'About Minion Boys Hostel'}
        </h1>
        <div className="w-20 h-1 mt-4 rounded-full" style={{ background: `linear-gradient(90deg, ${COLORS.blue}, ${COLORS.pink})` }} />
      </div>

      {/* Description */}
      <div className="rounded-2xl border p-6 sm:p-8 mb-12" style={cardStyle}>
        <p className="text-sm sm:text-base leading-relaxed" style={{ color: textColor }}>
          {about?.description || 'Minion Boys Hostel started with one idea: a hostel stay shouldn\'t feel like a compromise. Every room here is big by design, whether one resident lives in it or four share it, and every single resident gets a personal bed, a personal locker, floor-wise bathrooms with hot & cold water, and a balcony. We keep the essentials — water, power, Wi-Fi, meals, cleanliness and safety — running around the clock, across our New Baneshwor and Mid-Baneshwor houses.'}
        </p>
      </div>

      {/* Mission & Vision */}
      <div className="grid md:grid-cols-2 gap-6 mb-12">
        {about?.mission && (
          <div className="rounded-2xl border p-6 sm:p-8" style={cardStyle}>
            <div className="flex items-center gap-3 mb-4">
              <span className="h-12 w-12 rounded-xl flex items-center justify-center" style={{ background: `${COLORS.blue}22` }}>
                <Target size={24} style={{ color: COLORS.blue }} />
              </span>
              <h3 className="text-lg font-bold" style={{ color: textColor }}>Our Mission</h3>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: muted }}>{about.mission}</p>
          </div>
        )}
        {about?.vision && (
          <div className="rounded-2xl border p-6 sm:p-8" style={cardStyle}>
            <div className="flex items-center gap-3 mb-4">
              <span className="h-12 w-12 rounded-xl flex items-center justify-center" style={{ background: `${COLORS.pink}22` }}>
                <Award size={24} style={{ color: COLORS.pink }} />
              </span>
              <h3 className="text-lg font-bold" style={{ color: textColor }}>Our Vision</h3>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: muted }}>{about.vision}</p>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        {[
          ['9+', 'Amenities', COLORS.red, '🏠'],
          ['4', 'Room Types', COLORS.blue, '🛏️'],
          ['24/7', 'Power & Wi-Fi', COLORS.green, '⚡'],
          ['100+', 'Happy Residents', COLORS.pink, '😊']
        ].map(([num, label, color, emoji]) => (
          <div 
            key={label} 
            className="rounded-2xl border p-4 sm:p-6 text-center"
            style={cardStyle}
          >
            <div className="text-3xl sm:text-4xl mb-2">{emoji}</div>
            <div 
              className="text-2xl sm:text-3xl font-extrabold"
              style={{ fontFamily: "'IBM Plex Mono', monospace", color }}
            >
              {num}
            </div>
            <div className="text-xs sm:text-sm mt-1" style={{ color: muted }}>{label}</div>
          </div>
        ))}
      </div>

      {/* About Photos - Full Size No Crop */}
      {about?.aboutPhotos?.length > 0 && (
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <span className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ background: `${COLORS.blue}22` }}>
              <ImageIcon size={20} style={{ color: COLORS.blue }} />
            </span>
            <h3 className="text-xl font-bold" style={{ color: textColor }}>Gallery</h3>
          </div>
          <div className={`grid ${about.aboutPhotos.length === 1 ? 'grid-cols-1 max-w-2xl mx-auto' : 'grid-cols-1 md:grid-cols-2'} gap-6`}>
            {about.aboutPhotos.map((photo, index) => (
              <div 
                key={index} 
                className="rounded-2xl overflow-hidden border shadow-lg transition-transform hover:scale-[1.02] duration-300"
                style={{ borderColor: dark ? COLORS.borderDark : COLORS.borderLight }}
              >
                <img 
                  src={photo} 
                  alt={`About ${index + 1}`} 
                  className="w-full h-auto object-contain"
                  style={{ 
                    maxHeight: '500px',
                    width: '100%',
                    objectFit: 'contain',
                    background: dark ? '#1a1a2e' : '#f5f5f5'
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Facilities */}
      {about?.facilities?.length > 0 && (
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <span className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ background: `${COLORS.green}22` }}>
              <Users size={20} style={{ color: COLORS.green }} />
            </span>
            <h3 className="text-xl font-bold" style={{ color: textColor }}>Our Facilities</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {about.facilities.map((facility, index) => {
              const icons = [Wifi, Coffee, Clock, Shield, Building, Star, Heart, CheckCircle];
              const colors = [COLORS.blue, COLORS.pink, COLORS.green, COLORS.red, COLORS.sky, COLORS.amber, COLORS.pink, COLORS.blue];
              const Icon = icons[index % icons.length];
              const color = colors[index % colors.length];
              return (
                <div 
                  key={index} 
                  className="rounded-2xl border p-4 text-center hover:shadow-lg transition-shadow"
                  style={cardStyle}
                >
                  <span className="h-12 w-12 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: `${color}22` }}>
                    <Icon size={20} style={{ color }} />
                  </span>
                  <p className="text-sm font-semibold" style={{ color: textColor }}>{facility}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Rules & Regulations */}
      {(about?.rulesPhoto || about?.rulesText) && (
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <span className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ background: `${COLORS.amber}22` }}>
              <BookOpen size={20} style={{ color: COLORS.amber }} />
            </span>
            <h3 className="text-xl font-bold" style={{ color: textColor }}>Rules & Regulations</h3>
          </div>
          <div className={`grid ${about?.rulesPhoto && about?.rulesText ? 'md:grid-cols-2' : 'grid-cols-1'} gap-6`}>
            {about?.rulesPhoto && (
              <div className="rounded-2xl overflow-hidden border shadow-lg" style={{ borderColor: dark ? COLORS.borderDark : COLORS.borderLight }}>
                <img 
                  src={about.rulesPhoto} 
                  alt="Rules & Regulations" 
                  className="w-full h-auto object-contain"
                  style={{ 
                    maxHeight: '600px',
                    width: '100%',
                    objectFit: 'contain',
                    background: dark ? '#1a1a2e' : '#f5f5f5'
                  }}
                />
              </div>
            )}
            {about?.rulesText && (
              <div className="rounded-2xl border p-6 sm:p-8" style={cardStyle}>
                <div className="space-y-3">
                  {about.rulesText.split('\n').filter(line => line.trim()).map((line, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <span className="h-6 w-6 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ background: `${COLORS.amber}22` }}>
                        <span className="text-[10px] font-bold" style={{ color: COLORS.amber }}>{i + 1}</span>
                      </span>
                      <p className="text-sm leading-relaxed" style={{ color: textColor }}>{line}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Contact / Location Section */}
      <div className="rounded-3xl border p-6 sm:p-10 mb-8" style={cardStyle}>
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4" style={{ color: textColor }}>
              <MapPin size={20} className="inline mr-2" style={{ color: COLORS.red }} />
              Find Us
            </h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin size={18} style={{ color: COLORS.blue }} className="shrink-0 mt-0.5" />
                <span className="text-sm" style={{ color: muted }}>Mid-Baneshwor, Ward 10, Kathmandu, Nepal</span>
              </div>
              <div className="flex items-start gap-3">
                <Phone size={18} style={{ color: COLORS.green }} className="shrink-0 mt-0.5" />
                <span className="text-sm" style={{ color: muted }}>+977-98XXXXXXXX</span>
              </div>
              <div className="flex items-start gap-3">
                <Mail size={18} style={{ color: COLORS.pink }} className="shrink-0 mt-0.5" />
                <span className="text-sm" style={{ color: muted }}>stay@minionboyshostel.com</span>
              </div>
              <div className="flex items-start gap-3">
                <Globe size={18} style={{ color: COLORS.sky }} className="shrink-0 mt-0.5" />
                <span className="text-sm" style={{ color: muted }}>www.minionboyshostel.com</span>
              </div>
            </div>
          </div>
          <div>
            <h3 className="text-xl font-bold mb-4" style={{ color: textColor }}>
              <Heart size={20} className="inline mr-2" style={{ color: COLORS.pink }} />
              Why Choose Us
            </h3>
            <ul className="space-y-3">
              {[
                'Big rooms with personal bed & locker',
                'Hot & cold water in every floor',
                '24/7 electricity & Wi-Fi',
                'Affordable monthly rates',
                'Safe & secure environment',
                'Friendly community'
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3">
                  <CheckCircle size={16} style={{ color: COLORS.green }} className="shrink-0" />
                  <span className="text-sm" style={{ color: muted }}>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Testimonial / Quote */}
      <div className="rounded-3xl border p-6 sm:p-10 text-center" style={cardStyle}>
        <Quote size={32} style={{ color: COLORS.blue }} className="mx-auto mb-4 opacity-50" />
        <p className="text-lg sm:text-xl font-medium max-w-2xl mx-auto" style={{ color: textColor }}>
          "A room, a locker, a whole crew waiting. Minion Boys Hostel is more than just a place to stay — it's a community."
        </p>
        <p className="text-sm mt-3" style={{ color: muted }}>— Minion Boys Hostel Team</p>
      </div>
    </section>
  );
};

export default AboutPage;