import React from 'react';
import { Shield, Ticket, Clock, CheckCircle2 } from 'lucide-react';
import { StatCard } from '../../common/StatCard';

interface ClientMetricsGridProps {
  productsCount: number;
  totalTicketsCount: number;
  ongoingTicketsCount: number;
  resolvedTicketsCount: number;
}

export const ClientMetricsGrid: React.FC<ClientMetricsGridProps> = ({
  productsCount,
  totalTicketsCount,
  ongoingTicketsCount,
  resolvedTicketsCount,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <StatCard
        title="My Registered Products"
        value={productsCount}
        icon={Shield}
        iconBgColor="bg-blue-50"
        iconColor="text-blue-600"
      />
      <StatCard
        title="Total Service Tickets"
        value={totalTicketsCount}
        icon={Ticket}
        iconBgColor="bg-emerald-50"
        iconColor="text-emerald-600"
      />
      <StatCard
        title="Ongoing Tickets"
        value={ongoingTicketsCount}
        change="In progress"
        icon={Clock}
        iconBgColor="bg-amber-50"
        iconColor="text-amber-600"
      />
      <StatCard
        title="Resolved Tickets"
        value={resolvedTicketsCount}
        change="Completed"
        icon={CheckCircle2}
        iconBgColor="bg-purple-50"
        iconColor="text-purple-600"
      />
    </div>
  );
};
