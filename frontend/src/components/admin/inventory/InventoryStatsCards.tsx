import React from 'react';
import { Package, CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';
import { StatCard } from '../../common/StatCard';
import type { InventoryProduct } from '../../../types/inventory';

interface InventoryStatsCardsProps {
  inventory: InventoryProduct[];
}

export const InventoryStatsCards: React.FC<InventoryStatsCardsProps> = ({ inventory }) => {
  const inStock = inventory.filter((i) => i.status === 'IN_STOCK').length;
  const lowStock = inventory.filter((i) => i.status === 'LOW_STOCK').length;
  const outOfStock = inventory.filter((i) => i.status === 'OUT_OF_STOCK').length;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <StatCard title="Total Products" value={inventory.length} icon={Package} iconBgColor="bg-blue-50" iconColor="text-blue-600" />
      <StatCard title="In Stock" value={inStock} icon={CheckCircle2} iconBgColor="bg-emerald-50" iconColor="text-emerald-600" />
      <StatCard title="Low Stock" value={lowStock} change="Reorder Soon" isPositive={false} icon={AlertTriangle} iconBgColor="bg-amber-50" iconColor="text-amber-600" />
      <StatCard title="Out of Stock" value={outOfStock} change="Critical" isPositive={false} icon={AlertCircle} iconBgColor="bg-rose-50" iconColor="text-rose-600" />
    </div>
  );
};
