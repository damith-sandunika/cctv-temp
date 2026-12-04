import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, User as UserIcon, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { useAppDataStore } from '../../../store/appDataStore';
import { PopupModal } from '../../common/PopupModal';
import { ChangePasswordForm } from './ChangePasswordForm';

interface HeaderProfileMenuProps {
  roleDisplayName: string;
}

export const HeaderProfileMenu: React.FC<HeaderProfileMenuProps> = ({ roleDisplayName }) => {
  const navigate = useNavigate();
  const boxRef = useRef<HTMLDivElement>(null);
  const { user, logout } = useAuthStore();
  const { backendConnected } = useAppDataStore();
  const [isOpen, setIsOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div ref={boxRef} className="relative">
      <button type="button" onClick={() => setIsOpen(!isOpen)} className="flex items-center gap-2 sm:gap-3 p-1 sm:p-1.5 sm:pl-3 rounded-2xl hover:bg-slate-100 transition-all cursor-pointer" aria-label="User Profile Menu">
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
          {user?.fullName?.charAt(0) || user?.username?.charAt(0)?.toUpperCase() || 'U'}
        </div>
        <div className="hidden md:flex flex-col text-left">
          <span className="text-xs font-bold text-slate-800 leading-tight">{user?.fullName || user?.username}</span>
          <span className="text-[10px] text-slate-500 font-medium">{roleDisplayName}</span>
        </div>
        <ChevronDown className="w-4 h-4 text-slate-400 hidden sm:block" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50">
          <div className="px-4 py-2 border-b border-slate-100 mb-1 text-left">
            <p className="text-xs font-bold text-slate-900 truncate">{user?.fullName || user?.username}</p>
            <p className="text-[10px] text-slate-500 truncate">{user?.email || 'user@lumina.com'}</p>
          </div>
          <button type="button" onClick={() => { setIsOpen(false); setShowProfile(true); }} className="w-full px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 text-left">
            <UserIcon className="w-4 h-4 text-slate-400" /> <span>Profile &amp; Password</span>
          </button>
          <button type="button" onClick={handleLogout} className="w-full px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 text-left font-medium">
            <LogOut className="w-4 h-4" /> <span>Sign Out</span>
          </button>
        </div>
      )}

      <PopupModal isOpen={showProfile} onClose={() => setShowProfile(false)} title="Account Profile" subtitle={roleDisplayName} size="sm">
        <div className="space-y-4 text-xs text-slate-700">
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5">
            <p><strong>Full Name:</strong> {user?.fullName}</p>
            <p><strong>Username:</strong> @{user?.username}</p>
            <p><strong>Email:</strong> {user?.email}</p>
            <p><strong>Assigned Role:</strong> {user?.roles.join(', ')}</p>
          </div>
          <div className={`p-3 rounded-xl border flex items-center gap-2 font-semibold ${backendConnected ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-amber-50 border-amber-200 text-amber-700'}`}>
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{backendConnected ? 'Connected to Spring Boot API' : 'Offline Session'}</span>
          </div>
          <ChangePasswordForm />
        </div>
      </PopupModal>
    </div>
  );
};
