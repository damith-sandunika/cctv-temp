import React from 'react';
import { Phone, Mail, Star, ShieldCheck, RefreshCw } from 'lucide-react';
import type { Technician, TechnicianStatus } from '../../../types/technician';
import { usePagination } from '../../../hooks/usePagination';
import { StatusBadge } from '../../common/StatusBadge';
import { ActionIconGroup } from '../../common/ActionIconGroup';
import { DataTablePagination } from '../../common/DataTablePagination';

interface TechnicianListTableProps {
  technicians: Technician[];
  onStatusToggle: (id: string, current: TechnicianStatus) => void;
  onView: (tech: Technician) => void;
  onEdit: (tech: Technician) => void;
  onDelete: (tech: Technician) => void;
}

export const TechnicianListTable: React.FC<TechnicianListTableProps> = ({
  technicians, onStatusToggle, onView, onEdit, onDelete,
}) => {
  const pg = usePagination(technicians, 8);
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="py-3.5 px-4">Technician Info</th><th className="py-3.5 px-4">Specialization</th>
              <th className="py-3.5 px-4">Contact Details</th><th className="py-3.5 px-4">Workload &amp; Rating</th>
              <th className="py-3.5 px-4">Presence</th><th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {pg.pagedItems.length === 0 ? (
              <tr><td colSpan={6} className="py-10 text-center text-slate-400">No technicians registered yet.</td></tr>
            ) : (
              pg.pagedItems.map((tech) => (
                <tr key={tech.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">{tech.fullName.charAt(0)}</div>
                      <div><span className="font-bold text-slate-900 block">{tech.fullName}</span><span className="font-mono text-[11px] text-slate-400">{tech.employeeId}</span></div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4"><span className="font-medium text-slate-700 inline-flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />{tech.specialization}</span></td>
                  <td className="py-3.5 px-4 text-slate-600 space-y-0.5">
                    <p className="flex items-center gap-1"><Phone className="w-3 h-3 text-slate-400" /> {tech.phone}</p>
                    <p className="flex items-center gap-1 text-[11px] text-slate-400"><Mail className="w-3 h-3" /> {tech.email}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-slate-800 block">{tech.activeJobsCount} active • {tech.completedJobsCount} done</span>
                    <span className="text-[11px] text-amber-500 flex items-center gap-0.5 font-bold mt-0.5"><Star className="w-3 h-3 fill-amber-400" /> {tech.averageRating.toFixed(1)} rating</span>
                  </td>
                  <td className="py-3.5 px-4"><StatusBadge status={tech.status} /></td>
                  <td className="py-3.5 px-4 text-right">
                    <ActionIconGroup onView={() => onView(tech)} onEdit={() => onEdit(tech)} onDelete={() => onDelete(tech)}>
                      <button type="button" onClick={() => onStatusToggle(tech.id, tech.status)} title="Cycle Presence Status" className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer">
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </ActionIconGroup>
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
