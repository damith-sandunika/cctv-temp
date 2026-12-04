import React from 'react';
import { Phone, MapPin, UserCheck, Calendar, Wrench } from 'lucide-react';
import type { ServiceTicket } from '../../types/ticket';
import { PopupModal } from './PopupModal';
import { StatusBadge } from './StatusBadge';

interface ViewTicketModalProps {
  ticket: ServiceTicket | null;
  onClose: () => void;
  onEdit?: (ticket: ServiceTicket) => void;
}

export const ViewTicketModal: React.FC<ViewTicketModalProps> = ({ ticket, onClose, onEdit }) => {
  if (!ticket) return null;

  return (
    <PopupModal
      isOpen={Boolean(ticket)}
      onClose={onClose}
      title={`${ticket.ticketNumber} • ${ticket.subject}`}
      subtitle={`Created ${ticket.createdAt} • ${ticket.serviceType.replace('_', ' ')}`}
      size="lg"
      footer={
        <>
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/70">Close</button>
          {onEdit && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(ticket);
              }}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
            >
              Edit Ticket
            </button>
          )}
        </>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
          <div className="flex items-center gap-2">
            <StatusBadge status={ticket.status} />
            <StatusBadge status={ticket.priority} />
          </div>
          {ticket.scheduledDate && (
            <span className="text-[11px] font-semibold text-slate-600 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" /> Scheduled: {ticket.scheduledDate}
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 rounded-xl border border-slate-200/80 space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Client Contact</p>
            <p className="font-bold text-slate-900">{ticket.clientName}</p>
            <p className="text-slate-600 flex items-center gap-1.5"><Phone className="w-3 h-3 text-slate-400" /> {ticket.clientPhone || 'N/A'}</p>
            <p className="text-slate-600 flex items-center gap-1.5"><MapPin className="w-3 h-3 text-slate-400" /> {ticket.clientAddress || 'N/A'}</p>
          </div>
          <div className="p-3 rounded-xl border border-slate-200/80 space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Hardware & Dispatch</p>
            <p className="font-bold text-slate-900 flex items-center gap-1.5"><Wrench className="w-3.5 h-3.5 text-blue-600" /> {ticket.productName || 'General System'}</p>
            <p className="text-[11px] text-slate-500 font-mono">{ticket.productModel || 'Standard'}</p>
            <p className="text-slate-700 font-semibold flex items-center gap-1.5 pt-1">
              <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
              {ticket.assignedTechnicianName ? `Assigned: ${ticket.assignedTechnicianName}` : 'Unassigned'}
            </p>
          </div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
          <p className="text-[10px] font-bold text-slate-400 uppercase">Issue Description</p>
          <p className="text-slate-700 leading-relaxed">{ticket.description}</p>
        </div>
        {ticket.resolutionNotes && (
          <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-1">
            <p className="text-[10px] font-bold text-emerald-700 uppercase">Resolution / Technician Notes</p>
            <p className="text-slate-700 leading-relaxed">{ticket.resolutionNotes}</p>
          </div>
        )}
      </div>
    </PopupModal>
  );
};
