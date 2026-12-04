import React from 'react';
import type { ServiceTicket } from '../../types/ticket';
import { usePagination } from '../../hooks/usePagination';
import { StatusBadge } from '../common/StatusBadge';
import { ActionIconGroup } from '../common/ActionIconGroup';
import { DataTablePagination } from '../common/DataTablePagination';

interface TechnicianOngoingJobsTableProps {
  tickets: ServiceTicket[];
  onViewJob: (ticket: ServiceTicket) => void;
  onManageJob: (ticket: ServiceTicket) => void;
}

export const TechnicianOngoingJobsTable: React.FC<TechnicianOngoingJobsTableProps> = ({
  tickets, onViewJob, onManageJob,
}) => {
  const pg = usePagination(tickets, 8);
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-2xs overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100">
        <h2 className="text-base font-bold text-slate-800">My Assigned Service Jobs</h2>
        <p className="text-xs text-slate-500">Service requests allocated to your work schedule</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100">
            <tr>
              <th className="py-3 px-5">Ticket #</th><th className="py-3 px-4">Client</th>
              <th className="py-3 px-4">Issue Description</th><th className="py-3 px-4">Priority</th>
              <th className="py-3 px-4">Status</th><th className="py-3 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {pg.pagedItems.length === 0 ? (
              <tr><td colSpan={6} className="py-10 text-center text-slate-400">No assigned jobs pending.</td></tr>
            ) : (
              pg.pagedItems.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-5 font-mono font-bold text-blue-600">{t.ticketNumber}</td>
                  <td className="py-3 px-4 font-bold text-slate-900">{t.clientName}</td>
                  <td className="py-3 px-4 text-slate-600 max-w-xs truncate">{t.subject}</td>
                  <td className="py-3 px-4"><StatusBadge status={t.priority} /></td>
                  <td className="py-3 px-4"><StatusBadge status={t.status} /></td>
                  <td className="py-3 px-5 text-right">
                    <ActionIconGroup onView={() => onViewJob(t)} onEdit={() => onManageJob(t)} editTitle="Update Job & Submit Report" />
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
