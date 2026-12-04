import React from 'react';
import { Camera, MapPin, Calendar, Wrench } from 'lucide-react';
import type { CustomerAsset } from '../../../types/client';
import { ActionIconGroup } from '../../common/ActionIconGroup';

interface ProductCardItemProps {
  asset: CustomerAsset;
  onViewDetails: (asset: CustomerAsset) => void;
  onEdit: (asset: CustomerAsset) => void;
  onDelete: (asset: CustomerAsset) => void;
  onRequestService: (asset: CustomerAsset) => void;
}

export const ProductCardItem: React.FC<ProductCardItemProps> = ({
  asset, onViewDetails, onEdit, onDelete, onRequestService,
}) => {
  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between">
      <div>
        <div className="h-32 bg-slate-50/80 rounded-xl mb-4 flex items-center justify-center border border-slate-100 relative">
          <Camera className="w-12 h-12 text-slate-300" />
          <span
            className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
              asset.isUnderWarranty
                ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                : 'bg-rose-50 text-rose-600 border border-rose-200'
            }`}
          >
            {asset.isUnderWarranty ? 'Warranty Active' : 'Expired'}
          </span>
        </div>

        <p className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">{asset.brand} • {asset.category}</p>
        <h3 className="text-sm font-bold text-slate-800 line-clamp-1 mt-0.5">{asset.name}</h3>
        <p className="text-xs text-slate-400 font-mono mt-0.5">SN: {asset.serialNumber}</p>

        <div className="mt-3 space-y-1.5 text-xs text-slate-500">
          <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-slate-400" /><span className="truncate">{asset.location}</span></div>
          <div className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-slate-400" /><span>Installed: {asset.installationDate}</span></div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <ActionIconGroup onView={() => onViewDetails(asset)} onEdit={() => onEdit(asset)} onDelete={() => onDelete(asset)} />
        <button
          type="button"
          onClick={() => onRequestService(asset)}
          className="py-1.5 px-3 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
        >
          <Wrench className="w-3.5 h-3.5" />
          <span>Service</span>
        </button>
      </div>
    </div>
  );
};
