import React, { useState } from 'react';
import { toast } from 'sonner';
import { PlayCircle, CheckCircle, Phone, MapPin } from 'lucide-react';
import type { ServiceTicket } from '../../types/ticket';
import { PopupModal } from '../common/PopupModal';
import { useAuthStore } from '../../store/authStore';
import { useAppDataStore } from '../../store/appDataStore';

interface OngoingJobModalProps {
  ticket: ServiceTicket | null;
  onClose: () => void;
  onUpdateStatus: (id: string, status: 'IN_PROGRESS' | 'RESOLVED', notes?: string) => void;
  onSubmitReport: (data: {
    ticketId: string; ticketNumber: string; technicianId: string; technicianName: string;
    clientName: string; serviceDate: string; workDone: string; findings: string;
    partsUsed: Array<{ productId: string; productName: string; quantity: number }>;
    status: 'PENDING_REVIEW';
  }) => void;
}

export const OngoingJobModal: React.FC<OngoingJobModalProps> = ({ ticket, onClose, onUpdateStatus, onSubmitReport }) => {
  const { user } = useAuthStore();
  const { inventory } = useAppDataStore();
  const [workDone, setWorkDone] = useState('');
  const [findings, setFindings] = useState('');
  const [partId, setPartId] = useState(inventory[0]?.id || '');

  if (!ticket) return null;

  const handleStartWork = () => {
    onUpdateStatus(ticket.id, 'IN_PROGRESS');
    toast.success(`Job ${ticket.ticketNumber} marked as IN PROGRESS`);
  };

  const handleCompleteJob = () => {
    if (!workDone.trim()) return toast.error('Please describe work performed before closing');
    const selectedPart = inventory.find((p) => p.id === partId);
    onUpdateStatus(ticket.id, 'RESOLVED', workDone);
    onSubmitReport({
      ticketId: ticket.id, ticketNumber: ticket.ticketNumber,
      technicianId: user?.id || ticket.assignedTechnicianId || 'tech',
      technicianName: user?.fullName || ticket.assignedTechnicianName || 'Field Technician',
      clientName: ticket.clientName, serviceDate: new Date().toISOString().substring(0, 10),
      workDone, findings: findings || 'Routine maintenance completed.',
      partsUsed: selectedPart ? [{ productId: selectedPart.id, productName: selectedPart.name, quantity: 1 }] : [],
      status: 'PENDING_REVIEW',
    });
    toast.success(`Job ${ticket.ticketNumber} completed and service report submitted!`);
    setWorkDone(''); setFindings(''); onClose();
  };

  return (
    <PopupModal isOpen={Boolean(ticket)} onClose={onClose} title={`Field Workbench • ${ticket.ticketNumber}`} subtitle={ticket.subject} size="md">
      <div className="space-y-4 text-xs text-slate-700">
        <div className="p-3 bg-slate-50 rounded-xl space-y-1 border border-slate-100">
          <p className="font-bold text-slate-900">{ticket.clientName}</p>
          <p className="text-slate-500 flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> {ticket.clientPhone}</p>
          <p className="text-slate-500 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {ticket.clientAddress}</p>
        </div>
        <p className="text-slate-600 leading-relaxed bg-white p-2.5 border border-slate-200 rounded-xl">{ticket.description}</p>
        {ticket.status !== 'IN_PROGRESS' && ticket.status !== 'RESOLVED' && (
          <button type="button" onClick={handleStartWork} className="w-full py-2.5 rounded-xl bg-amber-500 text-white font-bold hover:bg-amber-600 flex items-center justify-center gap-2 cursor-pointer">
            <PlayCircle className="w-4 h-4" /> <span>Start Working on Job</span>
          </button>
        )}
        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <h4 className="font-bold text-slate-800">Complete & Submit Service Report</h4>
          <textarea rows={2} value={workDone} onChange={(e) => setWorkDone(e.target.value)} placeholder="Describe work performed..." className="w-full p-2.5 border border-slate-200 rounded-xl" />
          <input type="text" value={findings} onChange={(e) => setFindings(e.target.value)} placeholder="Diagnosis & findings..." className="w-full p-2.5 border border-slate-200 rounded-xl" />
          <select value={partId} onChange={(e) => setPartId(e.target.value)} className="w-full p-2.5 border border-slate-200 rounded-xl bg-white">
            <option value="">No replacement part used</option>
            {inventory.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.sku})</option>)}
          </select>
          <button type="button" onClick={handleCompleteJob} className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 flex items-center justify-center gap-2 cursor-pointer">
            <CheckCircle className="w-4 h-4" /> <span>Complete & Submit Report</span>
          </button>
        </div>
      </div>
    </PopupModal>
  );
};
