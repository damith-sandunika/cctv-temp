import React, { useState } from 'react';
import { toast } from 'sonner';
import type { InventoryCategory, InventoryProduct } from '../../../types/inventory';
import { PopupModal } from '../../common/PopupModal';

type ProductPayload = Omit<InventoryProduct, 'id' | 'sku' | 'status'>;

interface ProductFormModalProps {
  isOpen: boolean;
  initial?: InventoryProduct | null;
  onClose: () => void;
  onSave: (data: ProductPayload, editId?: string) => void;
}

const ProductFormInner: React.FC<Omit<ProductFormModalProps, 'isOpen'>> = ({ initial, onClose, onSave }) => {
  const [form, setForm] = useState({
    name: initial?.name || '', model: initial?.model || '', brand: initial?.brand || 'Hikvision',
    category: (initial?.category || 'IP_CAMERA') as InventoryCategory, description: initial?.description || '',
    currentStock: initial?.currentStock ?? 10, thresholdLimit: initial?.thresholdLimit ?? 5, unitPrice: initial?.unitPrice ?? 25000,
  });
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.model.trim()) return toast.error('Product name and model are required');
    const now = new Date().toISOString();
    onSave({
      ...form, name: form.name.trim(), model: form.model.trim(), brand: form.brand.trim(),
      description: form.description.trim(), createdAt: initial?.createdAt || now, updatedAt: now,
    }, initial?.id);
    toast.success(initial ? `Updated "${form.name}"` : `Added "${form.name}" to inventory`);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 text-xs">
      <input type="text" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Product Name *" required className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input type="text" value={form.brand} onChange={(e) => set('brand', e.target.value)} placeholder="Brand" className="px-3 py-2 border border-slate-200 rounded-xl" />
        <input type="text" value={form.model} onChange={(e) => set('model', e.target.value)} placeholder="Model *" required className="px-3 py-2 border border-slate-200 rounded-xl" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <select value={form.category} onChange={(e) => set('category', e.target.value as InventoryCategory)} className="px-3 py-2 border border-slate-200 rounded-xl bg-white">
          <option value="IP_CAMERA">IP Camera</option><option value="NVR">NVR / Recorder</option>
          <option value="NETWORKING">Networking & Cable</option><option value="ACCESSORIES">Accessories</option>
          <option value="POWER_SUPPLY">Power Supply</option><option value="STORAGE">Storage / HDD</option>
        </select>
        <input type="number" min="0" value={form.unitPrice} onChange={(e) => set('unitPrice', Number(e.target.value))} placeholder="Unit Price (LKR)" className="px-3 py-2 border border-slate-200 rounded-xl" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <input type="number" min="0" value={form.currentStock} onChange={(e) => set('currentStock', Number(e.target.value))} placeholder="Stock" className="px-3 py-2 border border-slate-200 rounded-xl" />
        <input type="number" min="1" value={form.thresholdLimit} onChange={(e) => set('thresholdLimit', Number(e.target.value))} placeholder="Alert Min" className="px-3 py-2 border border-slate-200 rounded-xl" />
      </div>
      <textarea rows={2} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Technical description..." className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
      <div className="flex justify-end gap-2 pt-1">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
        <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700">{initial ? 'Save Changes' : 'Save Product'}</button>
      </div>
    </form>
  );
};

export const ProductFormModal: React.FC<ProductFormModalProps> = (props) => (
  <PopupModal isOpen={props.isOpen} onClose={props.onClose} title={props.initial ? `Edit Product • ${props.initial.sku}` : 'Add New Product'} subtitle="Manage CCTV warehouse catalogue item" size="md">
    {props.isOpen && <ProductFormInner key={props.initial?.id ?? 'new'} {...props} />}
  </PopupModal>
);
