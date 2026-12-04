import React from 'react';
import { Camera, ShieldCheck, ChevronRight } from 'lucide-react';
import type { CustomerAsset } from '../../../types/client';

interface ClientProductCardProps {
  asset: CustomerAsset;
  onSelect: (asset: CustomerAsset) => void;
}

export const ClientProductCard: React.FC<ClientProductCardProps> = ({ asset, onSelect }) => {
  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-2xs hover:shadow-xs hover:border-blue-200 transition-all flex flex-col justify-between">
      <div>
        <div className="w-full h-28 bg-slate-50 rounded-xl mb-3 flex items-center justify-center border border-slate-100 relative group">
          <Camera className="w-10 h-10 text-slate-400 group-hover:text-blue-500 transition-colors" />
          <span
            className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-bold ${
              asset.isUnderWarranty ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-slate-100 text-slate-500'
            }`}
          >
            {asset.isUnderWarranty ? 'Warranty Active' : 'Warranty Expired'}
          </span>
        </div>
        <p className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">{asset.brand}</p>
        <h3 className="text-sm font-bold text-slate-800 line-clamp-1 mt-0.5">{asset.name}</h3>
        <p className="text-xs text-slate-400 font-mono mt-0.5">{asset.model}</p>
        <div className="mt-2 text-xs text-slate-500 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
          <span className="truncate">{asset.location}</span>
        </div>
      </div>
      <button
        type="button"
        onClick={() => onSelect(asset)}
        className="mt-4 w-full py-1.5 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50/40 flex items-center justify-center gap-1 transition-all"
      >
        <span>View Details</span>
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
