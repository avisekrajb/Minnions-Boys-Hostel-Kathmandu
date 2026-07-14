import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AppProvider } from './context/AppContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';

import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ServicesPage from './pages/ServicesPage';
import ContactPage from './pages/ContactPage';
import ProfilePage from './pages/ProfilePage';
import MyBookingPage from './pages/MyBookingPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

import Header from './components/Layout/Header';
import Footer from './components/Layout/Footer';
import MobileNav from './components/Layout/MobileNav';

function AppContent() {
  const { dark } = useTheme();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen w-full transition-colors duration-300" style={{
      background: dark ? '#0E1016' : '#FBFBFE',
      color: dark ? '#F5F6FA' : '#151621',
    }}>
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            fontFamily: "'Inter', sans-serif",
            borderRadius: '12px',
          },
        }}
      />
      <Header />
      <main className="pt-16 md:pt-20 pb-28 md:pb-0">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/mybooking" element={<MyBookingPage />} />
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        </Routes>
      </main>
      <Footer />
      <MobileNav />
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <ThemeProvider>
        <LanguageProvider>
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        </LanguageProvider>
      </ThemeProvider>
    </AppProvider>
  );
}

export default App;