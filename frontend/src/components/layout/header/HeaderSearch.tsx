import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppDataStore } from '../../../store/appDataStore';
import { useAuthStore } from '../../../store/authStore';

interface HeaderSearchProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const HeaderSearch: React.FC<HeaderSearchProps> = ({ mobileOpen = false, onCloseMobile }) => {
  const navigate = useNavigate();
  const { getPrimaryRole } = useAuthStore();
  const { tickets, inventory, globalSearchQuery, setGlobalSearchQuery } = useAppDataStore();
  const [focused, setFocused] = useState(false);

  const matches = useMemo(() => {
    const q = globalSearchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    const role = getPrimaryRole();
    const ticketRoute =
      role === 'ROLE_SUPER_ADMIN' ? '/super-admin/tickets' : role === 'ROLE_ADMIN' ? '/admin/tickets' : role === 'ROLE_TECHNICIAN' ? '/technician/ongoing-works' : '/client/service-requests';
    const prodRoute =
      role === 'ROLE_SUPER_ADMIN' ? '/super-admin/products' : role === 'ROLE_ADMIN' ? '/admin/products' : role === 'ROLE_TECHNICIAN' ? '/technician/request-product' : '/client/request-product';

    return [
      ...tickets.filter((t) => t.ticketNumber.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q) || t.clientName.toLowerCase().includes(q))
        .slice(0, 3).map((t) => ({ id: `t-${t.id}`, title: `${t.ticketNumber} • ${t.subject}`, sub: t.clientName, path: ticketRoute })),
      ...inventory.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.model.toLowerCase().includes(q))
        .slice(0, 3).map((p) => ({ id: `p-${p.id}`, title: `${p.sku} • ${p.name}`, sub: `${p.currentStock} units`, path: prodRoute })),
    ];
  }, [globalSearchQuery, tickets, inventory, getPrimaryRole]);

  return (
    <div className={`relative w-full ${mobileOpen ? 'block' : 'hidden md:block max-w-md'}`}>
      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
        <Search className="w-4 h-4" />
      </div>
      <input
        type="text"
        value={globalSearchQuery}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 180)}
        onChange={(e) => setGlobalSearchQuery(e.target.value)}
        placeholder="Search tickets, products, serials..."
        className="w-full pl-10 pr-9 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 outline-none"
      />
      {mobileOpen && onCloseMobile && (
        <button type="button" onClick={onCloseMobile} className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-700">
          <X className="w-4 h-4" />
        </button>
      )}
      {focused && matches.length > 0 && (
        <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50 space-y-1">
          {matches.map((m) => (
            <button key={m.id} type="button" onClick={() => { setGlobalSearchQuery(''); onCloseMobile?.(); navigate(m.path); }} className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 text-xs">
              <p className="font-bold text-slate-800 truncate">{m.title}</p>
              <p className="text-[11px] text-slate-400 truncate">{m.sub}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
