import React from 'react';
import { Phone, Mail, ShieldCheck, Star, Briefcase } from 'lucide-react';
import type { Technician } from '../../../types/technician';
import { PopupModal } from '../../common/PopupModal';
import { StatusBadge } from '../../common/StatusBadge';

interface ViewTechnicianModalProps {
  technician: Technician | null;
  onClose: () => void;
  onEdit: (tech: Technician) => void;
}

export const ViewTechnicianModal: React.FC<ViewTechnicianModalProps> = ({ technician, onClose, onEdit }) => {
  if (!technician) return null;

  return (
    <PopupModal
      isOpen={Boolean(technician)}
      onClose={onClose}
      title={technician.fullName}
      subtitle={`Employee ID: ${technician.employeeId} • Field Technician`}
      size="md"
      footer={
        <>
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/70">Close</button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(technician);
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
          >
            Edit Technician
          </button>
        </>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-extrabold text-sm">
              {technician.fullName.charAt(0)}
            </div>
            <div>
              <p className="font-bold text-slate-900">{technician.specialization}</p>
              <p className="text-[11px] text-slate-500">NIC: {technician.nicNumber || 'Not recorded'}</p>
            </div>
          </div>
          <StatusBadge status={technician.status} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 rounded-xl border border-slate-200/80 space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Contact Phone</p>
            <p className="font-semibold text-slate-800 flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-slate-400" /> {technician.phone}</p>
          </div>
          <div className="p-3 rounded-xl border border-slate-200/80 space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Email Address</p>
            <p className="font-semibold text-slate-800 flex items-center gap-1.5 truncate"><Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {technician.email}</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3 rounded-xl bg-blue-50/50 border border-blue-100 text-center">
            <Briefcase className="w-4 h-4 text-blue-600 mx-auto mb-1" />
            <p className="text-base font-extrabold text-slate-900">{technician.activeJobsCount}</p>
            <p className="text-[10px] font-semibold text-slate-500">Active Jobs</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100 text-center">
            <ShieldCheck className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
            <p className="text-base font-extrabold text-slate-900">{technician.completedJobsCount}</p>
            <p className="text-[10px] font-semibold text-slate-500">Completed</p>
          </div>
          <div className="p-3 rounded-xl bg-amber-50/50 border border-amber-100 text-center">
            <Star className="w-4 h-4 text-amber-500 mx-auto mb-1 fill-amber-400" />
            <p className="text-base font-extrabold text-slate-900">{technician.averageRating.toFixed(1)}</p>
            <p className="text-[10px] font-semibold text-slate-500">Avg Rating</p>
          </div>
        </div>
      </div>
    </PopupModal>
  );
};
