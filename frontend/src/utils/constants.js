import { 
    Droplet, Wifi, Sparkles, Lock, Camera, Zap, Pill, Shirt, BookOpen,
    UtensilsCrossed, Cookie, Soup, Egg, Bed, ShowerHead, Users,
    Home, Info, Wrench, Phone
  } from 'lucide-react';
  
  export const COLORS = {
    bgLight: '#FBFBFE',
    bgDark: '#0E1016',
    cardLight: '#FFFFFF',
    cardDark: '#191C24',
    headerLight: 'rgba(251,251,254,0.9)',
    headerDark: 'rgba(14,16,22,0.9)',
    borderLight: '#E9E9F1',
    borderDark: '#2A2E38',
    textLight: '#151621',
    textDark: '#F5F6FA',
    mutedLight: '#6E7180',
    mutedDark: '#9DA1B0',
    red: '#FF4D5E',
    sky: '#38BDF8',
    blue: '#3B82F6',
    green: '#22C55E',
    pink: '#EC4899',
    amber: '#F59E0B',
  };
  
  // NAV_LINKS uses icon NAMES (strings) that will be mapped to components
  export const NAV_LINKS = [
    { id: 'home', label: 'Home', icon: 'Home', path: '/', color: COLORS.blue },
    { id: 'about', label: 'About Us', icon: 'Info', path: '/about', color: COLORS.green },
    { id: 'services', label: 'Services', icon: 'Wrench', path: '/services', color: COLORS.pink },
    { id: 'contact', label: 'Contact Us', icon: 'Phone', path: '/contact', color: COLORS.red },
  ];
  
  export const ROOM_TYPES = [
    { id: 'single', label: 'Single', color: COLORS.red },
    { id: 'double', label: 'Double', color: COLORS.blue },
    { id: 'triple', label: 'Triple', color: COLORS.green },
    { id: 'four', label: 'Four', color: COLORS.pink },
  ];
  
  export const ROOMS = [
    { id: 'single', title: 'Single Room', people: 1, price: 16000, per: '/ month', color: COLORS.red },
    { id: 'double', title: 'Big Room · Shared', people: 2, price: 14000, per: '/ person / mo', color: COLORS.blue },
    { id: 'triple', title: 'Big Room · Shared', people: 3, price: 13000, per: '/ person / mo', color: COLORS.green },
    { id: 'four', title: 'Big Room · Shared', people: 4, price: 12000, per: '/ person / mo', color: COLORS.pink },
  ];
  
  export const SERVICE_COLORS = [COLORS.red, COLORS.sky, COLORS.blue, COLORS.green, COLORS.pink];
  
  export const SERVICES = [
    { icon: Droplet, label: 'Drinking Water' },
    { icon: Wifi, label: 'Wi-Fi' },
    { icon: Sparkles, label: 'Clean Room' },
    { icon: Lock, label: 'Locker' },
    { icon: Camera, label: 'CC Camera' },
    { icon: Zap, label: '24 Hrs Electricity' },
    { icon: Pill, label: 'Medicine' },
    { icon: Shirt, label: 'Laundry' },
    { icon: BookOpen, label: 'Study Table' },
  ].map((s, i) => ({ ...s, color: SERVICE_COLORS[i % SERVICE_COLORS.length] }));
  
  export const MEALS = [
    { icon: UtensilsCrossed, label: 'Lunch', time: '10:00 AM – 1:00 PM', color: COLORS.blue },
    { icon: Cookie, label: 'Snacks', time: '3:00 PM – 3:30 PM', color: COLORS.amber },
    { icon: Soup, label: 'Dinner', time: '7:00 PM – 8:30 PM', color: COLORS.pink },
  ];
  
  export const MENU_HIGHLIGHTS = [
    { icon: UtensilsCrossed, label: 'Chicken', freq: '2x a week', color: COLORS.red },
    { icon: Egg, label: 'Egg', freq: '3x a week', color: COLORS.amber },
    { icon: Soup, label: 'Paneer', freq: '1x a week', color: COLORS.green },
    { icon: Sparkles, label: 'Veg meals & snacks', freq: 'Every single day', color: COLORS.sky },
  ];
  
  export const ROOM_INCLUDED = [
    { icon: Bed, label: 'Personal bed & locker', color: COLORS.blue },
    { icon: ShowerHead, label: 'Floor-wise bathrooms · hot & cold water', color: COLORS.sky },
    { icon: Users, label: 'Private balcony', color: COLORS.green },
  ];
  
  export const REPLY_META = {
    pending: { label: 'Pending Reply', color: COLORS.amber, icon: 'Hourglass' },
    not_available: { label: 'Not Available', color: COLORS.red, icon: 'X' },
    available_soon: { label: 'Available Soon', color: COLORS.sky, icon: 'Clock' },
    confirmed: { label: 'Confirmed', color: COLORS.green, icon: 'CheckCircle2' },
  };
  
  export const REPLY_ORDER = ['not_available', 'available_soon', 'confirmed'];
  
  export const REPLY_MESSAGES = {
    not_available: 'Sorry, rooms are not available right now.',
    available_soon: 'Rooms are available, please come soon.',
    confirmed: 'Confirmed your room! Welcome to Minion Boys Hostel.',
  };
  
  export const STAGE_META = {
    visit: { label: 'Visit Hostel', color: COLORS.sky, icon: 'MapPin' },
    confirmed: { label: 'Confirmed', color: COLORS.green, icon: 'CheckCircle2' },
  };
  
  export const STAGE_ORDER = ['visit', 'confirmed'];
  
  export const DEFAULT_PASSWORD = '123456';
  
  export const REQUIRED_FOR_CONFIRM = [
    'fullName',
    'address',
    'email',
    'phone',
    'age',
    'gender',
    'parentContact',
    'roomType',
    'photo',
    'citFront',
    'citBack',
  ];