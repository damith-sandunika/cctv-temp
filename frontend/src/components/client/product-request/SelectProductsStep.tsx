import React, { useState } from 'react';
import type { InventoryProduct } from '../../../types/inventory';
import { FilterTabs } from '../../common/FilterTabs';
import { SelectProductCard } from './SelectProductCard';

export interface SelectedCartItem {
  product: InventoryProduct;
  quantity: number;
}

interface SelectProductsStepProps {
  inventory: InventoryProduct[];
  selectedItems: SelectedCartItem[];
  onToggleItem: (product: InventoryProduct) => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onNext: () => void;
}

export const SelectProductsStep: React.FC<SelectProductsStepProps> = ({
  inventory,
  selectedItems,
  onToggleItem,
  onUpdateQuantity,
  onNext,
}) => {
  const [activeCategory, setActiveCategory] = useState('ALL');

  const categories = [
    { id: 'ALL', label: 'All Products', count: inventory.length },
    { id: 'IP_CAMERA', label: 'IP Cameras' },
    { id: 'NVR', label: 'NVRs & Storage' },
    { id: 'NETWORKING', label: 'Networking' },
    { id: 'ACCESSORIES', label: 'Accessories' },
  ];

  const filtered = activeCategory === 'ALL' ? inventory : inventory.filter((p) => p.category === activeCategory);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-800">1. Select Products</h3>
          <p className="text-xs text-slate-500">Choose equipment or spare parts you want to request</p>
        </div>
        <FilterTabs options={categories} activeId={activeCategory} onSelect={setActiveCategory} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filtered.length === 0 ? (
          <div className="sm:col-span-2 lg:col-span-3 p-8 text-center rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-400">
            No products available in this category yet.
          </div>
        ) : (
          filtered.map((prod) => (
            <SelectProductCard
              key={prod.id}
              product={prod}
              cartItem={selectedItems.find((i) => i.product.id === prod.id)}
              onToggle={onToggleItem}
              onUpdateQty={onUpdateQuantity}
            />
          ))
        )}
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 pt-4 border-t border-slate-100">
        <span className="text-xs text-slate-500 font-medium">{selectedItems.length} item(s) selected</span>
        <button
          type="button"
          disabled={selectedItems.length === 0}
          onClick={onNext}
          className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold disabled:opacity-40 hover:bg-blue-700"
        >
          Next: Request Details →
        </button>
      </div>
    </div>
  );
};
