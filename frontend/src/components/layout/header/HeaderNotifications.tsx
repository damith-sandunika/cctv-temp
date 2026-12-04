import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, CheckCircle2 } from 'lucide-react';
import { useAppDataStore } from '../../../store/appDataStore';

export const HeaderNotifications: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const { tickets, inventory, productRequests } = useAppDataStore();

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const notifications = useMemo(() => {
    const list: Array<{ id: string; title: string; desc: string; tag: string }> = [];
    tickets.filter((t) => t.status === 'OPEN').slice(0, 2).forEach((t) => {
      list.push({ id: `t-${t.id}`, title: `Open Ticket: ${t.ticketNumber}`, desc: t.subject, tag: t.priority });
    });
    inventory.filter((p) => p.status !== 'IN_STOCK').slice(0, 2).forEach((p) => {
      list.push({ id: `p-${p.id}`, title: `Stock Alert: ${p.sku}`, desc: `${p.name} (${p.currentStock} left)`, tag: 'STOCK' });
    });
    productRequests.filter((r) => r.status === 'PENDING').slice(0, 1).forEach((r) => {
      list.push({ id: `r-${r.id}`, title: `Pending Order: ${r.requestNumber}`, desc: `Submitted by ${r.requesterName}`, tag: 'ORDER' });
    });
    return list;
  }, [tickets, inventory, productRequests]);

  return (
    <div ref={boxRef} className="relative">
      <button type="button" onClick={() => setIsOpen(!isOpen)} className="p-2 sm:p-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 relative transition-all" aria-label="View notifications">
        <Bell className="w-5 h-5" />
        {notifications.length > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full ring-2 ring-white" />}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-[calc(100vw-2rem)] sm:w-80 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 z-50">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-2">
            <h4 className="font-semibold text-sm text-slate-900">Live Alerts</h4>
            <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">{notifications.length} active</span>
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">All clear! No pending alerts.</p>
            ) : (
              notifications.map((n) => (
                <div key={n.id} className="p-2.5 rounded-xl hover:bg-slate-50 transition-colors text-left flex gap-3">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800 truncate">{n.title}</p>
                    <p className="text-[11px] text-slate-500 line-clamp-1">{n.desc}</p>
                    <span className="text-[10px] font-bold text-blue-600">{n.tag}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
