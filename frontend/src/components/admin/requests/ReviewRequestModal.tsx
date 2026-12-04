import React, { useState } from 'react';
import { toast } from 'sonner';
import type { ProductRequest, ProductRequestStatus } from '../../../types/productRequest';
import { PopupModal } from '../../common/PopupModal';
import { StatusBadge } from '../../common/StatusBadge';

interface ReviewRequestModalProps {
  request: ProductRequest | null;
  onClose: () => void;
  onSave: (id: string, patch: Partial<ProductRequest>) => void;
}

const ReviewInner: React.FC<{ request: ProductRequest; onClose: () => void; onSave: ReviewRequestModalProps['onSave'] }> = ({
  request, onClose, onSave,
}) => {
  const [status, setStatus] = useState<ProductRequestStatus>(request.status);
  const [notes, setNotes] = useState(request.adminNotes || '');
  const [ticketRef, setTicketRef] = useState(request.relatedTicketNumber || '');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(request.id, { status, adminNotes: notes.trim(), relatedTicketNumber: ticketRef.trim() || undefined });
    toast.success(`Updated ${request.requestNumber} (${status})`);
    onClose();
  };

  return (
    <form onSubmit={handleSave} className="space-y-4 text-xs">
      <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
        <span className="font-semibold text-slate-600">Current Status</span>
        <StatusBadge status={request.status} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <select value={status} onChange={(e) => setStatus(e.target.value as ProductRequestStatus)} className="px-3 py-2 border border-slate-200 rounded-xl bg-white">
          <option value="PENDING">Pending Review</option><option value="APPROVED">Approved</option>
          <option value="DISPATCHED">Dispatched</option><option value="REJECTED">Rejected</option>
        </select>
        <input type="text" value={ticketRef} onChange={(e) => setTicketRef(e.target.value)} placeholder="Optional Ticket #" className="px-3 py-2 border border-slate-200 rounded-xl" />
      </div>
      <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Administrator notes or decision reason..." className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
        <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700">Save Review</button>
      </div>
    </form>
  );
};

export const ReviewRequestModal: React.FC<ReviewRequestModalProps> = ({ request, onClose, onSave }) => (
  <PopupModal isOpen={Boolean(request)} onClose={onClose} title={request ? `Review / Edit ${request.requestNumber}` : ''} subtitle={request ? `${request.requesterName} (${request.requesterType})` : ''} size="md">
    {request && <ReviewInner key={request.id} request={request} onClose={onClose} onSave={onSave} />}
  </PopupModal>
);
