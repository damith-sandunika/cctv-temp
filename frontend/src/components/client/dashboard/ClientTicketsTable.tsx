import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Eye } from 'lucide-react';
import type { ServiceTicket } from '../../../types/ticket';
import { StatusBadge } from '../../common/StatusBadge';
import { useAuthStore } from '../../../store/authStore';

interface ClientTicketsTableProps {
  tickets: ServiceTicket[];
  onViewTicket: (ticket: ServiceTicket) => void;
}

export const ClientTicketsTable: React.FC<ClientTicketsTableProps> = ({ tickets, onViewTicket }) => {
  const role = useAuthStore((s) => s.getPrimaryRole());
  const viewAllPath =
    role === 'ROLE_SUPER_ADMIN' ? '/super-admin/tickets' : role === 'ROLE_ADMIN' ? '/admin/tickets' : '/client/service-requests';

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-2xs overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-800">Service Tickets</h2>
          <p className="text-xs text-slate-500">Live progress tracking of reported issues</p>
        </div>
        <Link to={viewAllPath} className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
          <span>View All ({tickets.length})</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="bg-slate-50/70 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100">
            <tr>
              <th className="py-3 px-5">Ticket ID</th>
              <th className="py-3 px-4">Subject</th>
              <th className="py-3 px-4">Product</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Created Date</th>
              <th className="py-3 px-5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {tickets.length === 0 ? (
              <tr><td colSpan={6} className="py-10 text-center text-slate-400">No service tickets recorded yet.</td></tr>
            ) : (
              tickets.slice(0, 5).map((ticket) => (
                <tr key={ticket.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3 px-5 font-mono font-bold text-blue-600">{ticket.ticketNumber}</td>
                  <td className="py-3 px-4 font-semibold text-slate-800 max-w-xs truncate">{ticket.subject}</td>
                  <td className="py-3 px-4 text-slate-500">{ticket.productModel}</td>
                  <td className="py-3 px-4"><StatusBadge status={ticket.status} /></td>
                  <td className="py-3 px-4 text-slate-500">{ticket.createdAt}</td>
                  <td className="py-3 px-5 text-right">
                    <button type="button" onClick={() => onViewTicket(ticket)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 font-semibold">
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
