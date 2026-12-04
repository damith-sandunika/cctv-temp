import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

interface BackNavButtonProps {
  onBack?: () => void;
}

export const BackNavButton: React.FC<BackNavButtonProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const getDefaultDashboardPath = useAuthStore((s) => s.getDefaultDashboardPath);

  const handleClick = () => {
    if (onBack) return onBack();
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(getDefaultDashboardPath());
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title="Go Back"
      aria-label="Go Back"
      className="w-9 h-9 rounded-xl border border-slate-200 bg-slate-50/90 text-slate-600 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 flex items-center justify-center shrink-0 transition-all active:scale-95 cursor-pointer"
    >
      <ArrowLeft className="w-4 h-4" />
    </button>
  );
};
