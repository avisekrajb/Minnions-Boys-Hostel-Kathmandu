import React, { createContext, useState, useContext, useEffect } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => useContext(LanguageContext);

// Translations
export const translations = {
  en: {
    nav_home: 'Home',
    nav_about: 'About Us',
    nav_services: 'Services',
    nav_contact: 'Contact Us',
    hero_tag1: 'Boys-only',
    hero_tag2: 'All-inclusive',
    hero_tag3: 'Big rooms',
    hero_title1: 'A room, a locker,',
    hero_title2: 'a whole crew',
    hero_title3: 'waiting.',
    hero_sub: 'Personal bed, personal locker, floor-wise bathrooms with hot & cold water, and a balcony — in every single room, whether you live alone or with three friends.',
    btn_services: 'See Services',
    btn_apply: 'Apply Now',
    why_title: 'Why residents stay',
    why1: 'Big rooms — never cramped, even shared',
    why2: 'Personal bed & locker for everyone',
    why3: 'Floor-wise bathrooms · hot & cold water',
    why4: 'Private balcony to hang out',
    services_eyebrow: 'Services',
    services_title: "Everything's handled.",
    rooms_eyebrow: 'Rooms & Pricing',
    rooms_title: 'Pick your crew size.',
    rooms_sub: 'Every room is a big room, with the same amenities either way.',
    meals_eyebrow: 'Meals',
    meals_title: 'Food, sorted every day.',
    meals_sub: 'Veg meals and snacks served every single day, with non-veg on rotation.',
    menu_highlights: 'Weekly menu highlights',
    testi_eyebrow: 'Testimonials',
    testi_title: "Straight from our residents.",
    testi_sub: 'Real words from the boys already living with us.',
    about_eyebrow: 'About Us',
    about_title: 'Built for boys who want more than a bed.',
    about_p1: 'Minion Boys Hostel started with one idea: a hostel stay shouldn\'t feel like a compromise. Every room here is big by design, whether one resident lives in it or four share it, and every single resident gets a personal bed, a personal locker, floor-wise bathrooms with hot & cold water, and a balcony.',
    about_p2: 'We keep the essentials — water, power, Wi-Fi, meals, cleanliness and safety — running around the clock, across our New Baneshwor and Mid-Baneshwor houses.',
    contact_eyebrow: 'Contact Us',
    contact_title: 'Come see the rooms.',
    contact_phone: 'Phone',
    contact_email: 'Email',
    contact_address: 'Address',
    contact_address_val: 'New Baneshwor & Mid-Baneshwor, Kathmandu Metropolitan City, Nepal',
    mybooking_eyebrow: 'My Booking',
    mybooking_title: 'Your hostel bookings.',
    mybooking_empty: "You haven't applied for a hostel booking yet.",
    myprofile_eyebrow: 'My Profile',
    myprofile_title: 'Your details.',
    login_title: 'Welcome back',
    login_btn: 'Login',
    signup_title: 'Join the crew',
    signup_btn: 'Create Account',
    apply_title: 'Apply for a hostel booking',
    whatsapp_title: 'Join our WhatsApp group',
    whatsapp_sub: 'Stay updated on hostel notices, meal changes and community chats.',
    whatsapp_btn: 'Join WhatsApp Group',
    logout_title: 'Do you want to logout?',
    logout_sub: "You'll need to login again to see your bookings.",
    logout_cancel: 'Cancel',
    logout_confirm: 'Logout',
    forgot_title: 'Reset Password',
    forgot_sub: 'Enter your email address and we\'ll send you a link to reset your password.',
    forgot_send: 'Send Reset Link',
    forgot_back: 'Back to Login',
    apply_name: 'Full Name',
    apply_email: 'Account Email',
    apply_phone: 'Phone',
    apply_address: 'Address',
    apply_members: 'Total Members (max 4)',
    apply_room: 'Room Type',
    apply_submit: 'Submit Application',
    apply_sent: 'Application received!',
    apply_sent_sub: 'Thanks, {name}! Track your application status anytime under My Booking.',
    apply_done: 'Done',
    admin_title: 'Manage the hostel.',
    admin_applications: 'Applications',
    admin_students: 'Students',
    admin_past: 'Past Students',
  },
  ne: {
    nav_home: 'गृहपृष्ठ',
    nav_about: 'हाम्रो बारे',
    nav_services: 'सेवाहरू',
    nav_contact: 'सम्पर्क',
    hero_tag1: 'केटाहरूका लागि मात्र',
    hero_tag2: 'सबै सुविधा सहित',
    hero_tag3: 'ठूला कोठाहरू',
    hero_title1: 'एउटा कोठा, लकर,',
    hero_title2: 'र एउटा पूरै समूह',
    hero_title3: 'पर्खिरहेको।',
    hero_sub: 'व्यक्तिगत ओछ्यान, व्यक्तिगत लकर, तला अनुसारको बाथरूम (तातो र चिसो पानी सहित), र ब्यालकनी — हरेक कोठामा, तपाईं एक्लै बस्नुहुन्छ वा तीन साथीसँग बस्नुहुन्छ।',
    btn_services: 'सेवाहरू हेर्नुहोस्',
    btn_apply: 'आवेदन दिनुहोस्',
    why_title: 'बासिन्दाहरू किन बस्छन्',
    why1: 'ठूला कोठाहरू — साझा गर्दा पनि कहिल्यै साँघुरो हुँदैन',
    why2: 'सबैका लागि व्यक्तिगत ओछ्यान र लकर',
    why3: 'तला अनुसारको बाथरूम · तातो र चिसो पानी',
    why4: 'रमाइलो गर्न निजी ब्यालकनी',
    services_eyebrow: 'सेवाहरू',
    services_title: 'सबै कुरा मिलाइएको।',
    rooms_eyebrow: 'कोठा र मूल्य',
    rooms_title: 'आफ्नो समूहको आकार छान्नुहोस्।',
    rooms_sub: 'हरेक कोठा ठूलो कोठा हो, उस्तै सुविधाहरू सहित।',
    meals_eyebrow: 'खाना',
    meals_title: 'हरेक दिन खानाको राम्रो व्यवस्था।',
    meals_sub: 'शाकाहारी खाना र खाजा हरेक दिन, मासु पालैपालो।',
    menu_highlights: 'साप्ताहिक मेनु विशेषताहरू',
    testi_eyebrow: 'प्रतिक्रियाहरू',
    testi_title: 'हाम्रा बासिन्दाहरूको भनाइमा।',
    testi_sub: 'हामीसँग बस्ने केटाहरूका आफ्नै शब्दहरू।',
    about_eyebrow: 'हाम्रो बारे',
    about_title: 'ओछ्यानभन्दा बढी चाहने केटाहरूका लागि निर्मित।',
    about_p1: 'मिनियन बोइज होस्टेल एउटा सोचबाट सुरु भयो: होस्टेलमा बस्नु सम्झौता जस्तो लाग्नु हुँदैन। यहाँको हरेक कोठा ठूलो बनाइएको छ, एक जना बसोस् वा चार जनाले साझा गरोस्, र हरेक बासिन्दाले व्यक्तिगत ओछ्यान, व्यक्तिगत लकर, तला अनुसारको बाथरूम (तातो-चिसो पानी सहित), र ब्यालकनी पाउँछन्।',
    about_p2: 'हामी पानी, बिजुली, वाइफाइ, खाना, सरसफाइ र सुरक्षा जस्ता आवश्यक कुराहरू निरन्तर चलाइराख्छौं — हाम्रो नयाँ बानेश्वर र मध्य बानेश्वर दुबै घरहरूमा।',
    contact_eyebrow: 'सम्पर्क',
    contact_title: 'कोठाहरू हेर्न आउनुहोस्।',
    contact_phone: 'फोन',
    contact_email: 'इमेल',
    contact_address: 'ठेगाना',
    contact_address_val: 'नयाँ बानेश्वर र मध्य बानेश्वर, काठमाडौं महानगरपालिका, नेपाल',
    mybooking_eyebrow: 'मेरो बुकिङ',
    mybooking_title: 'तपाईंको होस्टेल बुकिङ।',
    mybooking_empty: 'तपाईंले अझै होस्टेल बुकिङका लागि आवेदन दिनुभएको छैन।',
    myprofile_eyebrow: 'मेरो प्रोफाइल',
    myprofile_title: 'तपाईंको विवरण।',
    login_title: 'फेरि स्वागत छ',
    login_btn: 'लगइन',
    signup_title: 'समूहमा सामेल हुनुहोस्',
    signup_btn: 'खाता बनाउनुहोस्',
    apply_title: 'होस्टेल बुकिङका लागि आवेदन दिनुहोस्',
    whatsapp_title: 'हाम्रो व्हाट्सएप समूहमा जोडिनुहोस्',
    whatsapp_sub: 'होस्टेलका सूचना, खाना परिवर्तन र समुदायको कुराकानीमा अपडेट रहनुहोस्।',
    whatsapp_btn: 'व्हाट्सएप समूह जोइन गर्नुहोस्',
    logout_title: 'के तपाईं लगआउट गर्न चाहनुहुन्छ?',
    logout_sub: 'तपाईंको बुकिङ हेर्नको लागि फेरि लगइन गर्नुहोस्।',
    logout_cancel: 'रद्द गर्नुहोस्',
    logout_confirm: 'लगआउट',
    forgot_title: 'पासवर्ड रिसेट गर्नुहोस्',
    forgot_sub: 'तपाईंको इमेल ठेगाना प्रविष्ट गर्नुहोस् र हामी तपाईंलाई पासवर्ड रिसेट गर्नको लागि लिङ्क पठाउँछौं।',
    forgot_send: 'रिसेट लिङ्क पठाउनुहोस्',
    forgot_back: 'लगइनमा फर्कनुहोस्',
    apply_name: 'पूरा नाम',
    apply_email: 'खाता इमेल',
    apply_phone: 'फोन नम्बर',
    apply_address: 'ठेगाना',
    apply_members: 'जम्मा सदस्य (अधिकतम ४)',
    apply_room: 'कोठाको प्रकार',
    apply_submit: 'आवेदन पेश गर्नुहोस्',
    apply_sent: 'आवेदन प्राप्त भयो!',
    apply_sent_sub: 'धन्यवाद, {name}! तपाईंको आवेदन स्थिति मेरो बुकिङ अन्तर्गत जाँच गर्नुहोस्।',
    apply_done: 'सम्पन्न',
    admin_title: 'होस्टेल व्यवस्थापन गर्नुहोस्।',
    admin_applications: 'आवेदनहरू',
    admin_students: 'विद्यार्थीहरू',
    admin_past: 'पुराना विद्यार्थीहरू',
  }
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem('language');
    return saved || 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', lang);
  }, [lang]);

  const t = (key, params = {}) => {
    let text = translations[lang]?.[key] || translations.en[key] || key;
    // Replace params like {name}
    Object.keys(params).forEach(param => {
      text = text.replace(`{${param}}`, params[param]);
    });
    return text;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};