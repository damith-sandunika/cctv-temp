import React, { useState } from 'react';
import { toast } from 'sonner';
import { useAppDataStore } from '../../store/appDataStore';
import type { ServiceTicket } from '../../types/ticket';
import type { TechnicianReport } from '../../types/technician';
import { PageTitleSection } from '../../components/common/PageTitleSection';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ActionIconGroup } from '../../components/common/ActionIconGroup';
import { ViewTicketModal } from '../../components/common/ViewTicketModal';
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal';
import { TechnicianHistoryTable } from '../../components/technician/TechnicianHistoryTable';
import { ViewReportModal } from '../../components/admin/reports/ViewReportModal';
import { ReviewReportModal } from '../../components/admin/reports/ReviewReportModal';

export const TechnicianHistoryOfWorkPage: React.FC = () => {
  const { tickets, techReports, updateTechnicianReport, deleteTechnicianReport } = useAppDataStore();
  const [viewTicket, setViewTicket] = useState<ServiceTicket | null>(null);
  const [viewReport, setViewReport] = useState<TechnicianReport | null>(null);
  const [editReport, setEditReport] = useState<TechnicianReport | null>(null);
  const [deleteReport, setDeleteReport] = useState<TechnicianReport | null>(null);
  const completedJobs = tickets.filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED');

  return (
    <div className="w-full space-y-6">
      <PageTitleSection pageTitle="Completed Work & Service Reports" pageSubtitle="Review completed jobs and manage your submitted field service reports" />
      <TechnicianHistoryTable tickets={completedJobs} onView={setViewTicket} />
      <div className="bg-white rounded-2xl border border-slate-100 shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-800">My Submitted Field Reports</h2>
          <p className="text-xs text-slate-500">Edit or withdraw reports still pending admin audit</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-100">
              <tr>
                <th className="py-3 px-5">Report #</th>
                <th className="py-3 px-4">Ticket</th>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Service Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {techReports.length === 0 ? (
                <tr><td colSpan={6} className="py-8 text-center text-slate-400">No service reports submitted yet.</td></tr>
              ) : (
                techReports.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-5 font-mono font-bold text-blue-600">{r.reportNumber}</td>
                    <td className="py-3 px-4 font-mono">{r.ticketNumber}</td>
                    <td className="py-3 px-4 font-semibold">{r.clientName}</td>
                    <td className="py-3 px-4 text-slate-500">{r.serviceDate}</td>
                    <td className="py-3 px-4"><StatusBadge status={r.status} /></td>
                    <td className="py-3 px-5 text-right">
                      <ActionIconGroup
                        onView={() => setViewReport(r)}
                        onEdit={() => setEditReport(r)}
                        onDelete={() => setDeleteReport(r)}
                        canEdit={r.status === 'PENDING_REVIEW'}
                        canDelete={r.status === 'PENDING_REVIEW'}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <ViewTicketModal ticket={viewTicket} onClose={() => setViewTicket(null)} />
      <ViewReportModal report={viewReport} onClose={() => setViewReport(null)} onEdit={viewReport?.status === 'PENDING_REVIEW' ? setEditReport : undefined} />
      <ReviewReportModal report={editReport} canChangeStatus={false} onClose={() => setEditReport(null)} onSave={updateTechnicianReport} />
      <ConfirmDeleteModal
        isOpen={Boolean(deleteReport)}
        onClose={() => setDeleteReport(null)}
        itemName={deleteReport ? `${deleteReport.reportNumber}` : ''}
        onConfirm={() => { if (deleteReport) { deleteTechnicianReport(deleteReport.id); toast.success(`Deleted ${deleteReport.reportNumber}`); } }}
      />
    </div>
  );
};
