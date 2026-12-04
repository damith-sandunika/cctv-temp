import React from 'react';
import { Shield, ShieldAlert, ShieldCheck, Layers } from 'lucide-react';
import { StatCard } from '../../common/StatCard';
import type { CustomerAsset } from '../../../types/client';

interface ProductSummaryCardsProps {
  assets: CustomerAsset[];
}

export const ProductSummaryCards: React.FC<ProductSummaryCardsProps> = ({ assets }) => {
  const underWarrantyCount = assets.filter((a) => a.isUnderWarranty).length;
  const expiredWarrantyCount = assets.filter((a) => !a.isUnderWarranty).length;
  const uniqueCategoriesCount = new Set(assets.map((a) => a.category)).size;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <StatCard
        title="Total Products"
        value={assets.length}
        icon={Shield}
        iconBgColor="bg-blue-50"
        iconColor="text-blue-600"
      />
      <StatCard
        title="Under Warranty"
        value={underWarrantyCount}
        icon={ShieldCheck}
        iconBgColor="bg-emerald-50"
        iconColor="text-emerald-600"
      />
      <StatCard
        title="Warranty Expired"
        value={expiredWarrantyCount}
        icon={ShieldAlert}
        iconBgColor="bg-rose-50"
        iconColor="text-rose-600"
        isPositive={false}
      />
      <StatCard
        title="Product Categories"
        value={uniqueCategoriesCount}
        icon={Layers}
        iconBgColor="bg-purple-50"
        iconColor="text-purple-600"
      />
    </div>
  );
};
