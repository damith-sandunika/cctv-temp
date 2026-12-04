import React, { useState } from 'react';
import { toast } from 'sonner';
import type { ProductRequest, ProductRequestItem } from '../../../types/productRequest';
import { PopupModal } from '../../common/PopupModal';

interface ClientRequestEditModalProps {
  request: ProductRequest | null;
  onClose: () => void;
  onSave: (id: string, patch: Partial<ProductRequest>) => void;
}

const RequestEditInner: React.FC<{ request: ProductRequest; onClose: () => void; onSave: (id: string, patch: Partial<ProductRequest>) => void }> = ({
  request, onClose, onSave,
}) => {
  const [items, setItems] = useState<ProductRequestItem[]>(() => request.items.map((i) => ({ ...i })));
  const [ticketRef, setTicketRef] = useState(request.relatedTicketNumber || '');

  const updateQty = (idx: number, qty: number) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, quantity: Math.max(1, qty) } : it)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(request.id, { items, relatedTicketNumber: ticketRef.trim() || undefined });
    toast.success(`Updated ${request.requestNumber}`);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-xs">
      <div>
        <label className="font-bold text-slate-600 uppercase mb-1 block">Related Ticket Reference</label>
        <input type="text" value={ticketRef} onChange={(e) => setTicketRef(e.target.value)} placeholder="Optional ticket #" className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
      </div>
      <div className="space-y-2">
        <label className="font-bold text-slate-600 uppercase block">Item Quantities</label>
        {items.map((it, idx) => (
          <div key={idx} className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-slate-200">
            <div className="min-w-0">
              <p className="font-bold text-slate-800 truncate">{it.productName}</p>
              <p className="text-[11px] font-mono text-slate-400">{it.productModel}</p>
            </div>
            <input type="number" min="1" value={it.quantity} onChange={(e) => updateQty(idx, Number(e.target.value))} className="w-20 px-2.5 py-1.5 border border-slate-200 rounded-lg text-center font-bold" />
          </div>
        ))}
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
        <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700">Save Request</button>
      </div>
    </form>
  );
};

export const ClientRequestEditModal: React.FC<ClientRequestEditModalProps> = ({ request, onClose, onSave }) => (
  <PopupModal isOpen={Boolean(request)} onClose={onClose} title={request ? `Edit Request • ${request.requestNumber}` : ''} subtitle="Modify requested quantities before approval" size="md">
    {request && <RequestEditInner key={request.id} request={request} onClose={onClose} onSave={onSave} />}
  </PopupModal>
);
