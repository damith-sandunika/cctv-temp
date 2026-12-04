import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';
import { useAppDataStore } from '../../store/appDataStore';
import { useAuthStore } from '../../store/authStore';

export const DashboardLayout: React.FC = () => {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const getPrimaryRole = useAuthStore((s) => s.getPrimaryRole);
  const syncWithBackend = useAppDataStore((s) => s.syncWithBackend);
  const role = getPrimaryRole();

  useEffect(() => {
    if (role) {
      void syncWithBackend(role);
    }
  }, [role, syncWithBackend]);

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 font-sans">
      <div className="hidden lg:block shrink-0">
        <Sidebar />
      </div>

      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 z-40 lg:hidden backdrop-blur-xs transition-opacity"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      <div
        className={`fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 lg:hidden ${
          isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Sidebar onCloseMobile={() => setIsMobileSidebarOpen(false)} />
      </div>

      <div className="flex-1 flex flex-col min-w-0 overflow-x-clip relative">
        <TopHeader onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)} />
        <main className="flex-1 overflow-y-auto p-3.5 sm:p-5 md:p-6 lg:p-8">
          <div className="max-w-[1600px] mx-auto w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
