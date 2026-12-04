import React from 'react';
import type { ServiceTicket } from '../../types/ticket';
import { usePagination } from '../../hooks/usePagination';
import { RatingStars } from '../common/RatingStars';
import { ActionIconGroup } from '../common/ActionIconGroup';
import { DataTablePagination } from '../common/DataTablePagination';

interface TechnicianHistoryTableProps {
  tickets: ServiceTicket[];
  onView: (ticket: ServiceTicket) => void;
}

export const TechnicianHistoryTable: React.FC<TechnicianHistoryTableProps> = ({ tickets, onView }) => {
  const pg = usePagination(tickets, 8);
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100">
            <tr>
              <th className="py-3 px-5">Ticket #</th><th className="py-3 px-4">Client</th>
              <th className="py-3 px-4">Equipment</th><th className="py-3 px-4">Completed Date</th>
              <th className="py-3 px-4">Client Rating</th><th className="py-3 px-4">Resolution Notes</th>
              <th className="py-3 px-5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {pg.pagedItems.length === 0 ? (
              <tr><td colSpan={7} className="py-10 text-center text-slate-400">No completed jobs yet.</td></tr>
            ) : (
              pg.pagedItems.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-5 font-mono font-bold text-blue-600">{t.ticketNumber}</td>
                  <td className="py-3 px-4 font-bold text-slate-900">{t.clientName}</td>
                  <td className="py-3 px-4 text-slate-500">{t.productModel}</td>
                  <td className="py-3 px-4 text-slate-500">{t.updatedAt}</td>
                  <td className="py-3 px-4"><RatingStars rating={t.rating || 5} size="sm" /></td>
                  <td className="py-3 px-4 text-slate-600 max-w-xs truncate">{t.resolutionNotes || 'Service completed successfully.'}</td>
                  <td className="py-3 px-5 text-right"><ActionIconGroup onView={() => onView(t)} /></td>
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
