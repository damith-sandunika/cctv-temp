import React from 'react';
import { Bell, AlertTriangle, Sparkles, Info } from 'lucide-react';
import type { SystemAnnouncement } from '../../../types/client';

interface ClientAnnouncementsWidgetProps {
  announcements: SystemAnnouncement[];
}

export const ClientAnnouncementsWidget: React.FC<ClientAnnouncementsWidgetProps> = ({ announcements }) => {
  const getIcon = (type: string) => {
    if (type === 'MAINTENANCE' || type === 'ALERT') return <AlertTriangle className="w-4 h-4 text-amber-500" />;
    if (type === 'PROMO') return <Sparkles className="w-4 h-4 text-emerald-500" />;
    return <Info className="w-4 h-4 text-blue-500" />;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-2xs p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center"><Bell className="w-4 h-4" /></div>
        <div>
          <h3 className="text-sm font-bold text-slate-800">Current Announcements</h3>
          <p className="text-[11px] text-slate-400">Updates from SL Solutions</p>
        </div>
      </div>
      {announcements.length === 0 ? (
        <p className="text-xs text-slate-400 py-6 text-center bg-slate-50/60 rounded-xl border border-slate-100">
          No new announcements at this time.
        </p>
      ) : (
        <div className="space-y-3">
          {announcements.map((item) => (
            <div key={item.id} className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 shrink-0">{getIcon(item.type)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-800 truncate">{item.title}</h4>
                    <span className="text-[10px] text-slate-400 font-medium shrink-0">{item.date}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.content}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
