import React from 'react';
import { Plus } from 'lucide-react';
import type { ServiceTicket } from '../../../types/ticket';
import { usePagination } from '../../../hooks/usePagination';
import { StatusBadge } from '../../common/StatusBadge';
import { ActionIconGroup } from '../../common/ActionIconGroup';
import { DataTablePagination } from '../../common/DataTablePagination';

interface ClientTicketsListProps {
  tickets: ServiceTicket[];
  onNewRequest: () => void;
  onViewTicket: (ticket: ServiceTicket) => void;
  onEditTicket: (ticket: ServiceTicket) => void;
  onDeleteTicket: (ticket: ServiceTicket) => void;
}

export const ClientTicketsList: React.FC<ClientTicketsListProps> = ({
  tickets, onNewRequest, onViewTicket, onEditTicket, onDeleteTicket,
}) => {
  const pg = usePagination(tickets, 8);
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-2xs overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-800">My Service Requests History</h2>
          <p className="text-xs text-slate-500">Track, edit (while Open), or manage submitted service tickets</p>
        </div>
        <button type="button" onClick={onNewRequest} className="px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 flex items-center gap-1.5 shadow-2xs cursor-pointer self-start sm:self-auto">
          <Plus className="w-3.5 h-3.5" /> <span>New Service Request</span>
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead className="bg-slate-50 text-slate-500 uppercase font-semibold">
            <tr>
              <th className="py-3 px-5">Ticket #</th><th className="py-3 px-4">Subject</th>
              <th className="py-3 px-4">Equipment</th><th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Assigned Tech</th><th className="py-3 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {pg.pagedItems.length === 0 ? (
              <tr><td colSpan={6} className="py-10 text-center text-slate-400">No service requests submitted yet.</td></tr>
            ) : (
              pg.pagedItems.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-5 font-mono font-bold text-blue-600">{t.ticketNumber}</td>
                  <td className="py-3 px-4 font-semibold text-slate-800 truncate max-w-xs">{t.subject}</td>
                  <td className="py-3 px-4 text-slate-500">{t.productModel}</td>
                  <td className="py-3 px-4"><StatusBadge status={t.status} /></td>
                  <td className="py-3 px-4 text-slate-600">{t.assignedTechnicianName || '—'}</td>
                  <td className="py-3 px-5 text-right">
                    <ActionIconGroup onView={() => onViewTicket(t)} onEdit={() => onEditTicket(t)} onDelete={() => onDeleteTicket(t)} canEdit={t.status === 'OPEN'} canDelete={t.status === 'OPEN'} />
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
