import React from 'react';
import type { ProductRequest } from '../../../types/productRequest';
import { usePagination } from '../../../hooks/usePagination';
import { StatusBadge } from '../../common/StatusBadge';
import { ActionIconGroup } from '../../common/ActionIconGroup';
import { DataTablePagination } from '../../common/DataTablePagination';

interface AdminProductRequestsTableProps {
  requests: ProductRequest[];
  onView: (request: ProductRequest) => void;
  onEdit: (request: ProductRequest) => void;
  onDelete: (request: ProductRequest) => void;
}

export const AdminProductRequestsTable: React.FC<AdminProductRequestsTableProps> = ({
  requests, onView, onEdit, onDelete,
}) => {
  const pg = usePagination(requests, 8);
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100">
            <tr>
              <th className="py-3 px-5">Request ID</th><th className="py-3 px-4">Requester</th>
              <th className="py-3 px-4">Role</th><th className="py-3 px-4">Items / Quantity</th>
              <th className="py-3 px-4">Status</th><th className="py-3 px-4">Submitted At</th><th className="py-3 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {pg.pagedItems.length === 0 ? (
              <tr><td colSpan={7} className="py-10 text-center text-slate-400">No product requests found.</td></tr>
            ) : (
              pg.pagedItems.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-5 font-mono font-bold text-blue-600">{r.requestNumber}</td>
                  <td className="py-3 px-4 font-bold text-slate-900">{r.requesterName}</td>
                  <td className="py-3 px-4 text-slate-500">{r.requesterType}</td>
                  <td className="py-3 px-4 text-slate-700 max-w-xs truncate">{r.items.map((i) => `${i.productName} (x${i.quantity})`).join(', ')}</td>
                  <td className="py-3 px-4"><StatusBadge status={r.status} /></td>
                  <td className="py-3 px-4 text-slate-500">{r.createdAt}</td>
                  <td className="py-3 px-5 text-right"><ActionIconGroup onView={() => onView(r)} onEdit={() => onEdit(r)} onDelete={() => onDelete(r)} /></td>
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
