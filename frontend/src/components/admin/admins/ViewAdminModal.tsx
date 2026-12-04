import React from 'react';
import { Shield, Mail, AtSign } from 'lucide-react';
import type { AdminUserAccount } from '../../../services/portalApi';
import { PopupModal } from '../../common/PopupModal';

interface ViewAdminModalProps {
  admin: AdminUserAccount | null;
  onClose: () => void;
  onEdit: (admin: AdminUserAccount) => void;
}

export const ViewAdminModal: React.FC<ViewAdminModalProps> = ({ admin, onClose, onEdit }) => {
  if (!admin) return null;

  return (
    <PopupModal
      isOpen={Boolean(admin)}
      onClose={onClose}
      title={admin.name}
      subtitle={`Staff Account • @${admin.username}`}
      size="sm"
      footer={
        <>
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/70">Close</button>
          <button type="button" onClick={() => { onClose(); onEdit(admin); }} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700">
            Edit Account
          </button>
        </>
      }
    >
      <div className="space-y-3 text-xs">
        <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100">
          <span className="font-bold text-slate-800 flex items-center gap-1.5"><Shield className="w-4 h-4 text-blue-600" /> {admin.role}</span>
          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${admin.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
            {admin.status}
          </span>
        </div>
        <div className="p-3 rounded-xl border border-slate-200/80 space-y-2">
          <p className="flex items-center gap-2 text-slate-700"><AtSign className="w-3.5 h-3.5 text-slate-400" /> Username: <strong className="font-mono">@{admin.username}</strong></p>
          <p className="flex items-center gap-2 text-slate-700"><Mail className="w-3.5 h-3.5 text-slate-400" /> Email: <strong>{admin.email}</strong></p>
        </div>
      </div>
    </PopupModal>
  );
};
