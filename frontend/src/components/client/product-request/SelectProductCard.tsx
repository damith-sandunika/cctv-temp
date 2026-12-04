import React from 'react';
import { Plus, Minus, Package } from 'lucide-react';
import type { InventoryProduct } from '../../../types/inventory';
import type { SelectedCartItem } from './SelectProductsStep';

interface SelectProductCardProps {
  product: InventoryProduct;
  cartItem?: SelectedCartItem;
  onToggle: (p: InventoryProduct) => void;
  onUpdateQty: (id: string, delta: number) => void;
}

export const SelectProductCard: React.FC<SelectProductCardProps> = ({
  product,
  cartItem,
  onToggle,
  onUpdateQty,
}) => {
  const isSelected = Boolean(cartItem);
  return (
    <div className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
      isSelected ? 'border-blue-600 bg-blue-50/30' : 'border-slate-200 bg-white'
    }`}>
      <div>
        <div className="h-20 bg-slate-50 rounded-xl mb-2.5 flex items-center justify-center text-slate-400">
          <Package className="w-7 h-7" />
        </div>
        <p className="text-[10px] font-bold text-blue-600 uppercase">{product.brand}</p>
        <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{product.name}</h4>
        <p className="text-[11px] font-mono text-slate-400">{product.model}</p>
        <p className="text-xs font-bold text-slate-700 mt-1.5">LKR {product.unitPrice.toLocaleString()}</p>
      </div>

      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
        {isSelected ? (
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => onUpdateQty(product.id, -1)} className="w-6 h-6 rounded border flex items-center justify-center hover:bg-slate-100">
              <Minus className="w-3 h-3" />
            </button>
            <span className="text-xs font-bold text-slate-800 px-1">{cartItem?.quantity}</span>
            <button type="button" onClick={() => onUpdateQty(product.id, 1)} className="w-6 h-6 rounded border flex items-center justify-center hover:bg-slate-100">
              <Plus className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => onToggle(product)} className="w-full py-1 px-3 rounded-xl border border-blue-600 text-blue-600 text-xs font-bold hover:bg-blue-600 hover:text-white transition-colors">
            + Add to Request
          </button>
        )}
      </div>
    </div>
  );
};
