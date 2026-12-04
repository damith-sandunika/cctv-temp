import React from 'react';
import { Camera, Wrench, Pencil } from 'lucide-react';
import type { CustomerAsset } from '../../../types/client';
import { PopupModal } from '../../common/PopupModal';

interface ProductDetailModalProps {
  asset: CustomerAsset | null;
  onClose: () => void;
  onEdit?: (asset: CustomerAsset) => void;
  onRequestService?: (asset: CustomerAsset) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  asset, onClose, onEdit, onRequestService,
}) => {
  if (!asset) return null;

  return (
    <PopupModal
      isOpen={Boolean(asset)}
      onClose={onClose}
      title={asset.name}
      subtitle={`Asset Serial: ${asset.serialNumber}`}
      size="md"
      footer={
        <>
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/70">Close</button>
          {onEdit && (
            <button type="button" onClick={() => { onClose(); onEdit(asset); }} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50">
              <Pencil className="w-3.5 h-3.5" /> Edit
            </button>
          )}
          {onRequestService && (
            <button type="button" onClick={() => { onClose(); onRequestService(asset); }} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700">
              <Wrench className="w-3.5 h-3.5" /> Request Service
            </button>
          )}
        </>
      }
    >
      <div className="space-y-4 text-xs text-slate-700">
        <div className="h-32 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100">
          <Camera className="w-14 h-14 text-slate-300" />
        </div>
        <div className="p-3.5 bg-slate-50/70 rounded-xl border border-slate-100 space-y-2">
          <div className="flex justify-between"><span className="text-slate-400">Brand</span><span className="font-bold text-slate-800">{asset.brand}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Model Number</span><span className="font-mono font-bold text-slate-800">{asset.model}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Category</span><span className="font-semibold text-slate-800">{asset.category}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Location</span><span className="font-semibold text-slate-800">{asset.location}</span></div>
        </div>
        <div className="p-3.5 bg-blue-50/50 rounded-xl border border-blue-100 space-y-2">
          <h4 className="font-bold text-blue-900 uppercase text-[10px] tracking-wider">Warranty Information</h4>
          <div className="flex justify-between"><span className="text-slate-500">Installed</span><span className="font-semibold text-slate-800">{asset.installationDate}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Warranty Expiry</span><span className="font-semibold text-slate-800">{asset.warrantyExpiryDate}</span></div>
          <div className="flex justify-between">
            <span className="text-slate-500">Coverage Status</span>
            <span className={`font-bold ${asset.isUnderWarranty ? 'text-emerald-600' : 'text-rose-600'}`}>
              {asset.isUnderWarranty ? 'Active Warranty Coverage' : 'Warranty Expired'}
            </span>
          </div>
        </div>
      </div>
    </PopupModal>
  );
};
