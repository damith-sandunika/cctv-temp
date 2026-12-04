import React, { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useAppDataStore } from '../../store/appDataStore';
import type { ServiceTicket } from '../../types/ticket';
import type { CustomerAsset } from '../../types/client';
import { ViewTicketModal } from '../../components/common/ViewTicketModal';
import { ClientWelcomeBanner } from '../../components/client/dashboard/ClientWelcomeBanner';
import { ClientMetricsGrid } from '../../components/client/dashboard/ClientMetricsGrid';
import { ClientProductsSection } from '../../components/client/dashboard/ClientProductsSection';
import { ClientTicketsTable } from '../../components/client/dashboard/ClientTicketsTable';
import { ClientAnnouncementsWidget } from '../../components/client/dashboard/ClientAnnouncementsWidget';
import { ProductDetailModal } from '../../components/client/products/ProductDetailModal';

export const ClientDashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const { tickets, clientAssets, announcements } = useAppDataStore();
  const [selectedTicket, setSelectedTicket] = useState<ServiceTicket | null>(null);
  const [selectedAsset, setSelectedAsset] = useState<CustomerAsset | null>(null);

  const ongoingTickets = tickets.filter((t) => t.status === 'IN_PROGRESS' || t.status === 'ASSIGNED');
  const resolvedTickets = tickets.filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED');

  return (
    <div className="w-full space-y-6">
      <ClientWelcomeBanner clientName={user?.fullName || 'Valued Client'} />
      <ClientMetricsGrid
        productsCount={clientAssets.length}
        totalTicketsCount={tickets.length}
        ongoingTicketsCount={ongoingTickets.length}
        resolvedTicketsCount={resolvedTickets.length}
      />
      <ClientProductsSection assets={clientAssets} onSelectAsset={setSelectedAsset} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ClientTicketsTable tickets={tickets} onViewTicket={setSelectedTicket} />
        </div>
        <div className="lg:col-span-1">
          <ClientAnnouncementsWidget announcements={announcements} />
        </div>
      </div>
      <ViewTicketModal ticket={selectedTicket} onClose={() => setSelectedTicket(null)} />
      <ProductDetailModal asset={selectedAsset} onClose={() => setSelectedAsset(null)} />
    </div>
  );
};
