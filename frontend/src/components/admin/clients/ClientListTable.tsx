import React from 'react';
import { Phone, Mail, MapPin, Building2 } from 'lucide-react';
import type { ClientProfile } from '../../../types/client';
import { usePagination } from '../../../hooks/usePagination';
import { StatusBadge } from '../../common/StatusBadge';
import { ActionIconGroup } from '../../common/ActionIconGroup';
import { DataTablePagination } from '../../common/DataTablePagination';

interface ClientListTableProps {
  clients: ClientProfile[];
  onView: (client: ClientProfile) => void;
  onEdit: (client: ClientProfile) => void;
  onDelete: (client: ClientProfile) => void;
}

export const ClientListTable: React.FC<ClientListTableProps> = ({ clients, onView, onEdit, onDelete }) => {
  const pg = usePagination(clients, 8);
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="py-3.5 px-4">Client &amp; Code</th><th className="py-3.5 px-4">Type &amp; Organization</th>
              <th className="py-3.5 px-4">Contact Info</th><th className="py-3.5 px-4">Assets &amp; Tickets</th>
              <th className="py-3.5 px-4">Status</th><th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {pg.pagedItems.length === 0 ? (
              <tr><td colSpan={6} className="py-10 text-center text-slate-400">No client accounts found.</td></tr>
            ) : (
              pg.pagedItems.map((client) => (
                <tr key={client.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="font-mono font-bold text-blue-600 block">{client.clientCode}</span>
                    <span className="font-bold text-slate-900 block mt-0.5">{client.fullName}</span>
                    <span className="text-[11px] text-slate-400">Joined {client.registeredDate}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-slate-800 flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5 text-slate-400" />{client.companyName || 'Residential Account'}</span>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase mt-0.5 block">{client.clientType} CLIENT</span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 space-y-0.5">
                    <p className="flex items-center gap-1"><Phone className="w-3 h-3 text-slate-400" /> {client.phone}</p>
                    <p className="flex items-center gap-1 text-[11px] text-slate-400"><Mail className="w-3 h-3" /> {client.email}</p>
                    <p className="flex items-center gap-1 text-[11px] text-slate-400 truncate max-w-[180px]"><MapPin className="w-3 h-3 shrink-0" /> {client.address}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-slate-800 block">{client.registeredAssetsCount} Assets</span>
                    <span className="text-[11px] text-blue-600 font-semibold">{client.activeTicketsCount} Active tickets</span>
                  </td>
                  <td className="py-3.5 px-4"><StatusBadge status={client.status} /></td>
                  <td className="py-3.5 px-4 text-right"><ActionIconGroup onView={() => onView(client)} onEdit={() => onEdit(client)} onDelete={() => onDelete(client)} /></td>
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
