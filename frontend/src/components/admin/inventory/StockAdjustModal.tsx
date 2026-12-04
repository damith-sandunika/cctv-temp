import React, { useState } from 'react';
import { toast } from 'sonner';
import type { InventoryProduct } from '../../../types/inventory';
import { PopupModal } from '../../common/PopupModal';

interface StockAdjustModalProps {
  product: InventoryProduct | null;
  onClose: () => void;
  onUpdateStock: (id: string, delta: number, type: 'STOCK_IN' | 'STOCK_OUT' | 'ADJUSTMENT') => void;
}

export const StockAdjustModal: React.FC<StockAdjustModalProps> = ({ product, onClose, onUpdateStock }) => {
  const [quantity, setQuantity] = useState(1);
  const [transactionType, setTransactionType] = useState<'STOCK_IN' | 'STOCK_OUT'>('STOCK_IN');

  if (!product) return null;

  const handleConfirm = () => {
    const delta = transactionType === 'STOCK_IN' ? quantity : -quantity;
    if (transactionType === 'STOCK_OUT' && quantity > product.currentStock) {
      toast.error('Cannot remove more stock than currently available!');
      return;
    }
    onUpdateStock(product.id, delta, transactionType);
    toast.success(`Successfully updated stock for ${product.name}`);
    setQuantity(1);
    onClose();
  };

  return (
    <PopupModal
      isOpen={Boolean(product)}
      onClose={onClose}
      title="Stock In / Stock Out"
      subtitle={`SKU: ${product.sku} • Current: ${product.currentStock} units`}
      size="sm"
      footer={
        <>
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/70">Cancel</button>
          <button type="button" onClick={handleConfirm} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700">Confirm Adjustment</button>
        </>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
          <h4 className="font-bold text-slate-800">{product.name}</h4>
          <p className="text-slate-500 font-mono mt-0.5">{product.model}</p>
        </div>
        <div>
          <label className="font-bold text-slate-600 uppercase mb-2 block">Transaction Type</label>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setTransactionType('STOCK_IN')} className={`py-2 rounded-xl font-bold border ${transactionType === 'STOCK_IN' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white border-slate-200'}`}>
              + Stock In
            </button>
            <button type="button" onClick={() => setTransactionType('STOCK_OUT')} className={`py-2 rounded-xl font-bold border ${transactionType === 'STOCK_OUT' ? 'bg-rose-600 text-white border-rose-600' : 'bg-white border-slate-200'}`}>
              - Stock Out
            </button>
          </div>
        </div>
        <div>
          <label className="font-bold text-slate-600 uppercase mb-1 block">Quantity (Units) *</label>
          <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
        </div>
      </div>
    </PopupModal>
  );
};
