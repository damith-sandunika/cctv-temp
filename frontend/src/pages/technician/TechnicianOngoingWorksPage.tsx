import React, { useState } from 'react';
import { useAppDataStore } from '../../store/appDataStore';
import type { ServiceTicket } from '../../types/ticket';
import { PageTitleSection } from '../../components/common/PageTitleSection';
import { ViewTicketModal } from '../../components/common/ViewTicketModal';
import { TechnicianOngoingJobsTable } from '../../components/technician/TechnicianOngoingJobsTable';
import { OngoingJobModal } from '../../components/technician/OngoingJobModal';

export const TechnicianOngoingWorksPage: React.FC = () => {
  const { tickets, updateTicketStatus, addTechnicianReport } = useAppDataStore();
  const [viewJob, setViewJob] = useState<ServiceTicket | null>(null);
  const [manageJob, setManageJob] = useState<ServiceTicket | null>(null);

  const ongoingAndAssigned = tickets.filter((t) => t.status === 'ASSIGNED' || t.status === 'IN_PROGRESS');

  return (
    <div className="w-full space-y-6">
      <PageTitleSection
        pageTitle="Active Assignments & Field Jobs"
        pageSubtitle="Inspect job details, log hardware diagnostics, and update on-site progress"
      />
      {ongoingAndAssigned.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 text-slate-400 text-sm">
          No active service jobs currently pending. Good work!
        </div>
      ) : (
        <TechnicianOngoingJobsTable tickets={ongoingAndAssigned} onViewJob={setViewJob} onManageJob={setManageJob} />
      )}
      <ViewTicketModal ticket={viewJob} onClose={() => setViewJob(null)} onEdit={setManageJob} />
      <OngoingJobModal ticket={manageJob} onClose={() => setManageJob(null)} onUpdateStatus={updateTicketStatus} onSubmitReport={addTechnicianReport} />
    </div>
  );
};
