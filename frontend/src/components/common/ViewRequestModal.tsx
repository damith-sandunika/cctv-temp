import React from 'react';
import { Package, User, Calendar, FileText } from 'lucide-react';
import type { ProductRequest } from '../../types/productRequest';
import { PopupModal } from './PopupModal';
import { StatusBadge } from './StatusBadge';

interface ViewRequestModalProps {
  request: ProductRequest | null;
  onClose: () => void;
  onEdit?: (req: ProductRequest) => void;
}

export const ViewRequestModal: React.FC<ViewRequestModalProps> = ({ request, onClose, onEdit }) => {
  if (!request) return null;

  return (
    <PopupModal
      isOpen={Boolean(request)}
      onClose={onClose}
      title={`Request ${request.requestNumber}`}
      subtitle={`Submitted by ${request.requesterName} (${request.requesterType}) • ${request.createdAt}`}
      size="md"
      footer={
        <>
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/70">Close</button>
          {onEdit && (
            <button type="button" onClick={() => { onClose(); onEdit(request); }} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700">
              Edit / Review
            </button>
          )}
        </>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100">
          <div className="flex items-center gap-2"><User className="w-4 h-4 text-blue-600" /><span className="font-bold text-slate-900">{request.requesterName}</span></div>
          <StatusBadge status={request.status} />
        </div>
        {request.relatedTicketNumber && (
          <div className="p-2.5 rounded-xl border border-slate-200/80 flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-600">Related Ticket: <strong className="font-mono text-slate-900">{request.relatedTicketNumber}</strong></span>
          </div>
        )}
        <div className="space-y-2">
          <h4 className="font-bold text-slate-500 uppercase text-[11px] flex items-center gap-1"><Package className="w-3.5 h-3.5" /> Requested Items ({request.items.length})</h4>
          {request.items.map((item, idx) => (
            <div key={idx} className="p-3 bg-white rounded-xl border border-slate-200 space-y-0.5">
              <div className="flex justify-between font-bold text-slate-800">
                <span>{item.productName}</span>
                <span className="text-blue-600 font-mono">Qty: {item.quantity}</span>
              </div>
              <p className="text-slate-500 font-mono text-[11px]">{item.productModel}</p>
              <p className="text-slate-600 text-[11px]">Purpose: {item.purpose}</p>
            </div>
          ))}
        </div>
        {request.adminNotes && (
          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1">
            <p className="text-[10px] font-bold text-amber-700 uppercase flex items-center gap-1"><FileText className="w-3 h-3" /> Reviewer Notes ({request.reviewedBy || 'Admin'})</p>
            <p className="text-slate-700">{request.adminNotes}</p>
          </div>
        )}
      </div>
    </PopupModal>
  );
};
