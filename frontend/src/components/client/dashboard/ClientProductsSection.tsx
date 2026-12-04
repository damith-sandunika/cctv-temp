import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Camera } from 'lucide-react';
import type { CustomerAsset } from '../../../types/client';
import { ClientProductCard } from './ClientProductCard';

interface ClientProductsSectionProps {
  assets: CustomerAsset[];
  onSelectAsset: (asset: CustomerAsset) => void;
}

export const ClientProductsSection: React.FC<ClientProductsSectionProps> = ({ assets, onSelectAsset }) => {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3.5">
        <div>
          <h2 className="text-base font-bold text-slate-800">My Registered Products</h2>
          <p className="text-xs text-slate-500">Active CCTV cameras, recorders and network assets</p>
        </div>
        <Link to="/client/my-products" className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 shrink-0">
          <span>View All ({assets.length})</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
      {assets.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center border border-slate-100 text-xs text-slate-400 flex flex-col items-center gap-2">
          <Camera className="w-8 h-8 text-slate-300" />
          <p>No CCTV equipment registered yet.</p>
          <Link to="/client/my-products" className="text-blue-600 font-bold hover:underline">Register your first device →</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {assets.slice(0, 4).map((asset) => <ClientProductCard key={asset.id} asset={asset} onSelect={onSelectAsset} />)}
        </div>
      )}
    </div>
  );
};
