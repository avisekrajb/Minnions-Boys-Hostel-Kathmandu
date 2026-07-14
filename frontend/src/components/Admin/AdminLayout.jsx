import React, { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { COLORS } from '../../utils/constants';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';

const AdminLayout = ({ children, activeTab, setActiveTab }) => {
  const { dark } = useTheme();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const bgColor = dark ? COLORS.bgDark : COLORS.bgLight;
  const textColor = dark ? COLORS.textDark : COLORS.textLight;

  return (
    <div className="min-h-screen" style={{ background: bgColor, color: textColor }}>
      {/* Sidebar */}
      <AdminSidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        dark={dark}
      />

      {/* Main Content */}
      <div className="md:ml-[280px] min-h-screen">
        {/* Header */}
        <AdminHeader 
          setIsSidebarOpen={setIsSidebarOpen} 
          dark={dark}
        />

        {/* Page Content */}
        <main className="pt-20 px-4 sm:px-6 pb-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;