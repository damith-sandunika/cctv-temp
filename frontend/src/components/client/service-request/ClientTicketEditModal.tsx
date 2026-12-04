import React, { useState } from 'react';
import { toast } from 'sonner';
import type { ServiceTicket, ServiceType, TicketPriority } from '../../../types/ticket';
import { PopupModal } from '../../common/PopupModal';

interface ClientTicketEditModalProps {
  ticket: ServiceTicket | null;
  onClose: () => void;
  onSave: (id: string, patch: Partial<ServiceTicket>) => void;
}

const EditInner: React.FC<{ ticket: ServiceTicket; onClose: () => void; onSave: (id: string, patch: Partial<ServiceTicket>) => void }> = ({
  ticket, onClose, onSave,
}) => {
  const [subject, setSubject] = useState(ticket.subject);
  const [serviceType, setServiceType] = useState<ServiceType>(ticket.serviceType);
  const [priority, setPriority] = useState<TicketPriority>(ticket.priority);
  const [description, setDescription] = useState(ticket.description);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return toast.error('Subject and description are required');
    onSave(ticket.id, { subject: subject.trim(), serviceType, priority, description: description.trim() });
    toast.success(`Updated ticket ${ticket.ticketNumber}`);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
      <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} required placeholder="Subject *" className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <select value={serviceType} onChange={(e) => setServiceType(e.target.value as ServiceType)} className="px-3 py-2 border border-slate-200 rounded-xl bg-white">
          <option value="REPAIR_FIX">Repair / Fix</option><option value="MAINTENANCE">Maintenance</option>
          <option value="INSTALLATION">Installation</option><option value="INSPECTION">Inspection</option>
        </select>
        <select value={priority} onChange={(e) => setPriority(e.target.value as TicketPriority)} className="px-3 py-2 border border-slate-200 rounded-xl bg-white">
          <option value="LOW">Low</option><option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option><option value="CRITICAL">Critical</option>
        </select>
      </div>
      <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} required placeholder="Issue description *" className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
        <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700">Save Changes</button>
      </div>
    </form>
  );
};

export const ClientTicketEditModal: React.FC<ClientTicketEditModalProps> = ({ ticket, onClose, onSave }) => (
  <PopupModal isOpen={Boolean(ticket)} onClose={onClose} title={ticket ? `Edit Request • ${ticket.ticketNumber}` : ''} subtitle="Modify pending ticket details before dispatch" size="md">
    {ticket && <EditInner key={ticket.id} ticket={ticket} onClose={onClose} onSave={onSave} />}
  </PopupModal>
);
