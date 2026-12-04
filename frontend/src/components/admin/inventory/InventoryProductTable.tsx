import React from 'react';
import { PackagePlus } from 'lucide-react';
import type { InventoryProduct } from '../../../types/inventory';
import { usePagination } from '../../../hooks/usePagination';
import { StatusBadge } from '../../common/StatusBadge';
import { ActionIconGroup } from '../../common/ActionIconGroup';
import { DataTablePagination } from '../../common/DataTablePagination';

interface InventoryProductTableProps {
  products: InventoryProduct[];
  onView: (product: InventoryProduct) => void;
  onEdit: (product: InventoryProduct) => void;
  onDelete: (product: InventoryProduct) => void;
  onAdjustStock: (product: InventoryProduct) => void;
}

export const InventoryProductTable: React.FC<InventoryProductTableProps> = ({
  products, onView, onEdit, onDelete, onAdjustStock,
}) => {
  const pg = usePagination(products, 8);
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="py-3.5 px-4">SKU &amp; Product</th><th className="py-3.5 px-4">Category</th>
              <th className="py-3.5 px-4">Price</th><th className="py-3.5 px-4">Stock Level</th>
              <th className="py-3.5 px-4">Status</th><th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {pg.pagedItems.length === 0 ? (
              <tr><td colSpan={6} className="py-10 text-center text-slate-400">No inventory products matched your search.</td></tr>
            ) : (
              pg.pagedItems.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="font-mono font-bold text-blue-600 block">{p.sku}</span>
                    <span className="font-bold text-slate-900 block mt-0.5">{p.name}</span>
                    <span className="text-[11px] text-slate-400">{p.brand} • {p.model}</span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-600">{p.category.replace('_', ' ')}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-800">LKR {p.unitPrice.toLocaleString()}</td>
                  <td className="py-3.5 px-4">
                    <span className="font-extrabold text-sm text-slate-900">{p.currentStock}</span>
                    <span className="text-[11px] text-slate-400 ml-1">units (min {p.thresholdLimit})</span>
                  </td>
                  <td className="py-3.5 px-4"><StatusBadge status={p.status} /></td>
                  <td className="py-3.5 px-4 text-right">
                    <ActionIconGroup onView={() => onView(p)} onEdit={() => onEdit(p)} onDelete={() => onDelete(p)}>
                      <button type="button" onClick={() => onAdjustStock(p)} title="Adjust Stock" className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer">
                        <PackagePlus className="w-4 h-4" />
                      </button>
                    </ActionIconGroup>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <DataTablePagination currentPage={pg.currentPage} totalPages={pg.totalPages} totalItems={pg.totalItems} pageSize={pg.pageSize} onPageChange={pg.setPage} />
    </div>
  );
};
