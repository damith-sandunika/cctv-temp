import React, { useState } from 'react';
import { toast } from 'sonner';
import { useAppDataStore } from '../../store/appDataStore';
import { usePagination } from '../../hooks/usePagination';
import type { TechnicianReport } from '../../types/technician';
import { PageTitleSection } from '../../components/common/PageTitleSection';
import { SearchInput } from '../../components/common/SearchInput';
import { FilterTabs } from '../../components/common/FilterTabs';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ActionIconGroup } from '../../components/common/ActionIconGroup';
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal';
import { DataTablePagination } from '../../components/common/DataTablePagination';
import { ViewReportModal } from '../../components/admin/reports/ViewReportModal';
import { ReviewReportModal } from '../../components/admin/reports/ReviewReportModal';

export const AdminTechnicalReportsPage: React.FC = () => {
  const { techReports, updateTechnicianReport, deleteTechnicianReport } = useAppDataStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeStatus, setActiveStatus] = useState('ALL');
  const [viewTarget, setViewTarget] = useState<TechnicianReport | null>(null);
  const [editTarget, setEditTarget] = useState<TechnicianReport | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TechnicianReport | null>(null);

  const filtered = techReports.filter((r) => {
    const q = searchQuery.toLowerCase();
    const matches = r.reportNumber.toLowerCase().includes(q) || r.ticketNumber.toLowerCase().includes(q) || r.technicianName.toLowerCase().includes(q) || r.clientName.toLowerCase().includes(q);
    return matches && (activeStatus === 'ALL' || r.status === activeStatus);
  });
  const pg = usePagination(filtered, 8);
  const statusTabs = [
    { id: 'ALL', label: 'All Reports', count: techReports.length },
    { id: 'PENDING_REVIEW', label: 'Pending', count: techReports.filter((r) => r.status === 'PENDING_REVIEW').length },
    { id: 'APPROVED', label: 'Approved', count: techReports.filter((r) => r.status === 'APPROVED').length },
    { id: 'REJECTED', label: 'Rejected', count: techReports.filter((r) => r.status === 'REJECTED').length },
  ];

  return (
    <div className="w-full space-y-6">
      <PageTitleSection pageTitle="Technical Service Reports" pageSubtitle="Audit field engineering reports, edit diagnostic summaries, and approve service filings" />
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="w-full sm:w-80"><SearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search reports, tickets, tech..." /></div>
        <FilterTabs options={statusTabs} activeId={activeStatus} onSelect={setActiveStatus} />
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100">
              <tr>
                <th className="py-3 px-5">Report #</th><th className="py-3 px-4">Ticket Ref</th><th className="py-3 px-4">Technician</th>
                <th className="py-3 px-4">Client</th><th className="py-3 px-4">Service Date</th><th className="py-3 px-4">Status</th><th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {pg.pagedItems.length === 0 ? (
                <tr><td colSpan={7} className="py-10 text-center text-slate-400">No technical reports matched your criteria.</td></tr>
              ) : (
                pg.pagedItems.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-5 font-mono font-bold text-blue-600">{r.reportNumber}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{r.ticketNumber}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{r.technicianName}</td>
                    <td className="py-3 px-4 text-slate-600">{r.clientName}</td>
                    <td className="py-3 px-4 text-slate-500">{r.serviceDate}</td>
                    <td className="py-3 px-4"><StatusBadge status={r.status} /></td>
                    <td className="py-3 px-5 text-right"><ActionIconGroup onView={() => setViewTarget(r)} onEdit={() => setEditTarget(r)} onDelete={() => setDeleteTarget(r)} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <DataTablePagination currentPage={pg.currentPage} totalPages={pg.totalPages} totalItems={pg.totalItems} pageSize={pg.pageSize} onPageChange={pg.setPage} />
      </div>
      <ViewReportModal report={viewTarget} onClose={() => setViewTarget(null)} onEdit={setEditTarget} />
      <ReviewReportModal report={editTarget} onClose={() => setEditTarget(null)} onSave={updateTechnicianReport} />
      <ConfirmDeleteModal isOpen={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} itemName={deleteTarget ? `${deleteTarget.reportNumber} (${deleteTarget.ticketNumber})` : ''} onConfirm={() => { if (deleteTarget) { deleteTechnicianReport(deleteTarget.id); toast.success(`Deleted ${deleteTarget.reportNumber}`); } }} />
    </div>
  );
};
