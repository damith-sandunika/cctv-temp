import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { Badge } from '../common/Badge';
import { HeaderBrand } from './header/HeaderBrand';
import { HeaderSearch } from './header/HeaderSearch';
import { HeaderNotifications } from './header/HeaderNotifications';
import { HeaderProfileMenu } from './header/HeaderProfileMenu';

interface TopHeaderProps {
  onToggleMobileSidebar: () => void;
}

const ROLE_NAME_MAP: Record<string, string> = {
  ROLE_SUPER_ADMIN: 'Super Admin',
  ROLE_ADMIN: 'Administrator',
  ROLE_TECHNICIAN: 'Technician',
  ROLE_CLIENT: 'Client',
};

export const TopHeader: React.FC<TopHeaderProps> = ({ onToggleMobileSidebar }) => {
  const { getPrimaryRole } = useAuthStore();
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const primaryRole = getPrimaryRole() || 'ROLE_CLIENT';
  const roleDisplayName = ROLE_NAME_MAP[primaryRole] || 'User';

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/90 px-3.5 sm:px-6 lg:px-8 sticky top-0 z-30 shadow-xs">
      <div className="h-16 sm:h-20 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 lg:gap-6 flex-1 min-w-0">
          <HeaderBrand roleDisplayName={roleDisplayName} onToggleMobileSidebar={onToggleMobileSidebar} />
          <HeaderSearch />
        </div>
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 md:hidden"
            aria-label="Toggle Search"
          >
            <Search className="w-5 h-5" />
          </button>
          <div className="hidden sm:block">
            <Badge variant="blue" size="md">{roleDisplayName}</Badge>
          </div>
          <HeaderNotifications />
          <HeaderProfileMenu roleDisplayName={roleDisplayName} />
        </div>
      </div>
      {mobileSearchOpen && (
        <div className="pb-3 md:hidden">
          <HeaderSearch mobileOpen onCloseMobile={() => setMobileSearchOpen(false)} />
        </div>
      )}
    </header>
  );
};
