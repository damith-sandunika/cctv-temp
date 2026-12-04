import React from 'react';
import { Plus } from 'lucide-react';
import type { ProductRequest } from '../../../types/productRequest';
import { usePagination } from '../../../hooks/usePagination';
import { StatusBadge } from '../../common/StatusBadge';
import { ActionIconGroup } from '../../common/ActionIconGroup';
import { DataTablePagination } from '../../common/DataTablePagination';

interface ClientRequestsHistoryTableProps {
  requests: ProductRequest[];
  onNewRequest?: () => void;
  onView: (req: ProductRequest) => void;
  onEdit: (req: ProductRequest) => void;
  onDelete: (req: ProductRequest) => void;
}

export const ClientRequestsHistoryTable: React.FC<ClientRequestsHistoryTableProps> = ({
  requests, onNewRequest, onView, onEdit, onDelete,
}) => {
  const pg = usePagination(requests, 8);
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-2xs overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-800">Product Requests History</h2>
          <p className="text-xs text-slate-500">Track equipment purchase and spare part requisitions</p>
        </div>
        {onNewRequest && (
          <button type="button" onClick={onNewRequest} className="px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 flex items-center gap-1.5 shadow-2xs cursor-pointer self-start sm:self-auto">
            <Plus className="w-3.5 h-3.5" /> <span>New Product Request</span>
          </button>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead className="bg-slate-50 text-slate-500 uppercase font-semibold">
            <tr>
              <th className="py-3 px-5">Request #</th><th className="py-3 px-4">Items Requested</th>
              <th className="py-3 px-4">Status</th><th className="py-3 px-4">Submitted At</th>
              <th className="py-3 px-4">Admin Response</th><th className="py-3 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {pg.pagedItems.length === 0 ? (
              <tr><td colSpan={6} className="py-10 text-center text-slate-400">No requests submitted yet.</td></tr>
            ) : (
              pg.pagedItems.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-5 font-mono font-bold text-blue-600">{r.requestNumber}</td>
                  <td className="py-3 px-4 text-slate-800 max-w-xs truncate">{r.items.map((i) => `${i.productName} (x${i.quantity})`).join(', ')}</td>
                  <td className="py-3 px-4"><StatusBadge status={r.status} /></td>
                  <td className="py-3 px-4 text-slate-500">{r.createdAt}</td>
                  <td className="py-3 px-4 text-slate-600 truncate max-w-[180px]">{r.adminNotes || 'Under review'}</td>
                  <td className="py-3 px-5 text-right">
                    <ActionIconGroup onView={() => onView(r)} onEdit={() => onEdit(r)} onDelete={() => onDelete(r)} canEdit={r.status === 'PENDING'} canDelete={r.status === 'PENDING'} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <DataTablePagination currentPage={pg.currentPage} totalPages={pg.totalPages} totalItems={pg.totalItems} pageSize={pg.pageSize} onPageChange={pg.setPage} />
    </div>
  );
};
