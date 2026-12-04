import React from 'react';
import { Package, Tag, Layers, DollarSign } from 'lucide-react';
import type { InventoryProduct } from '../../../types/inventory';
import { PopupModal } from '../../common/PopupModal';
import { StatusBadge } from '../../common/StatusBadge';

interface ViewProductModalProps {
  product: InventoryProduct | null;
  onClose: () => void;
  onEdit: (product: InventoryProduct) => void;
}

export const ViewProductModal: React.FC<ViewProductModalProps> = ({ product, onClose, onEdit }) => {
  if (!product) return null;

  return (
    <PopupModal
      isOpen={Boolean(product)}
      onClose={onClose}
      title={product.name}
      subtitle={`SKU: ${product.sku} • ${product.brand} ${product.model}`}
      size="md"
      footer={
        <>
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/70">Close</button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(product);
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
          >
            Edit Product
          </button>
        </>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100">
          <div className="flex items-center gap-2.5">
            <Package className="w-5 h-5 text-blue-600" />
            <div>
              <p className="font-bold text-slate-900">{product.category.replace('_', ' ')}</p>
              <p className="text-[11px] text-slate-500">Model: {product.model}</p>
            </div>
          </div>
          <StatusBadge status={product.status} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3 rounded-xl border border-slate-200/80">
            <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1"><Layers className="w-3 h-3" /> In Stock</p>
            <p className="text-base font-extrabold text-slate-900 mt-1">{product.currentStock} units</p>
          </div>
          <div className="p-3 rounded-xl border border-slate-200/80">
            <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1"><Tag className="w-3 h-3" /> Alert Min</p>
            <p className="text-base font-extrabold text-slate-900 mt-1">{product.thresholdLimit} units</p>
          </div>
          <div className="p-3 rounded-xl border border-slate-200/80">
            <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1"><DollarSign className="w-3 h-3" /> Unit Price</p>
            <p className="text-base font-extrabold text-slate-900 mt-1">LKR {product.unitPrice.toLocaleString()}</p>
          </div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
          <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Technical Description</p>
          <p className="text-slate-700 leading-relaxed">{product.description || 'No description provided.'}</p>
        </div>
      </div>
    </PopupModal>
  );
};
