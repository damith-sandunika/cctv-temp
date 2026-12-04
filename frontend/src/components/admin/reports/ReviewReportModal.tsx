import React, { useState } from 'react';
import { toast } from 'sonner';
import type { TechnicianReport } from '../../../types/technician';
import { PopupModal } from '../../common/PopupModal';

interface ReviewReportModalProps {
  report: TechnicianReport | null;
  canChangeStatus?: boolean;
  onClose: () => void;
  onSave: (id: string, patch: Partial<TechnicianReport>) => void;
}

const ReportEditInner: React.FC<{ report: TechnicianReport; canChangeStatus: boolean; onClose: () => void; onSave: ReviewReportModalProps['onSave'] }> = ({
  report, canChangeStatus, onClose, onSave,
}) => {
  const [workDone, setWorkDone] = useState(report.workDone);
  const [findings, setFindings] = useState(report.findings);
  const [status, setStatus] = useState<TechnicianReport['status']>(report.status);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workDone.trim()) return toast.error('Work done summary is required');
    const patch: Partial<TechnicianReport> = { workDone: workDone.trim(), findings: findings.trim() };
    if (canChangeStatus) patch.status = status;
    onSave(report.id, patch);
    toast.success(`Updated report ${report.reportNumber}`);
    onClose();
  };

  return (
    <form onSubmit={handleSave} className="space-y-3.5 text-xs">
      {canChangeStatus && (
        <div>
          <label className="font-bold text-slate-600 uppercase mb-1 block">Audit Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value as TechnicianReport['status'])} className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white">
            <option value="PENDING_REVIEW">Pending Review</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option>
          </select>
        </div>
      )}
      <div>
        <label className="font-bold text-slate-600 uppercase mb-1 block">Work Performed *</label>
        <textarea rows={3} value={workDone} onChange={(e) => setWorkDone(e.target.value)} required className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
      </div>
      <div>
        <label className="font-bold text-slate-600 uppercase mb-1 block">Diagnostic Findings</label>
        <textarea rows={2} value={findings} onChange={(e) => setFindings(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
        <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700">Save Report</button>
      </div>
    </form>
  );
};

export const ReviewReportModal: React.FC<ReviewReportModalProps> = ({ report, canChangeStatus = true, onClose, onSave }) => (
  <PopupModal isOpen={Boolean(report)} onClose={onClose} title={report ? `Edit ${canChangeStatus ? '/ Audit ' : ''}${report.reportNumber}` : ''} subtitle={report ? `Ticket ${report.ticketNumber} • ${report.technicianName}` : ''} size="md">
    {report && <ReportEditInner key={report.id} report={report} canChangeStatus={canChangeStatus} onClose={onClose} onSave={onSave} />}
  </PopupModal>
);
