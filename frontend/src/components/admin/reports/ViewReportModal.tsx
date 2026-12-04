import React from 'react';
import { ClipboardCheck, User, Calendar, Wrench } from 'lucide-react';
import type { TechnicianReport } from '../../../types/technician';
import { PopupModal } from '../../common/PopupModal';
import { StatusBadge } from '../../common/StatusBadge';

interface ViewReportModalProps {
  report: TechnicianReport | null;
  onClose: () => void;
  onEdit?: (report: TechnicianReport) => void;
}

export const ViewReportModal: React.FC<ViewReportModalProps> = ({ report, onClose, onEdit }) => {
  if (!report) return null;

  return (
    <PopupModal
      isOpen={Boolean(report)}
      onClose={onClose}
      title={`${report.reportNumber} • ${report.ticketNumber}`}
      subtitle={`Field Service Report by ${report.technicianName}`}
      size="md"
      footer={
        <>
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/70">Close</button>
          {onEdit && (
            <button type="button" onClick={() => { onClose(); onEdit(report); }} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700">
              Edit / Review
            </button>
          )}
        </>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
          <div className="space-y-0.5">
            <p className="font-bold text-slate-900 flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-blue-600" /> Client: {report.clientName}</p>
            <p className="text-slate-500 flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-slate-400" /> Service Date: {report.serviceDate}</p>
          </div>
          <StatusBadge status={report.status} />
        </div>
        <div>
          <h4 className="font-bold text-slate-500 uppercase text-[11px] mb-1 flex items-center gap-1"><ClipboardCheck className="w-3.5 h-3.5" /> Work Performed</h4>
          <p className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-slate-700 leading-relaxed">{report.workDone}</p>
        </div>
        <div>
          <h4 className="font-bold text-slate-500 uppercase text-[11px] mb-1">Technical Findings</h4>
          <p className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-slate-700 leading-relaxed">{report.findings || 'None noted'}</p>
        </div>
        {report.partsUsed.length > 0 && (
          <div>
            <h4 className="font-bold text-slate-500 uppercase text-[11px] mb-1.5 flex items-center gap-1"><Wrench className="w-3.5 h-3.5" /> Parts Used</h4>
            <div className="space-y-1.5">
              {report.partsUsed.map((p, i) => (
                <div key={i} className="p-2.5 bg-white border border-slate-200 rounded-xl flex justify-between font-semibold">
                  <span>{p.productName}</span>
                  <span className="text-blue-600 font-mono">Qty: {p.quantity}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </PopupModal>
  );
};
