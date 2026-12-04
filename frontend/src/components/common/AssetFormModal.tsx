import React, { useState } from 'react';
import { toast } from 'sonner';
import type { ClientProfile, CustomerAsset } from '../../types/client';
import { PopupModal } from './PopupModal';

interface AssetFormModalProps {
  isOpen: boolean;
  initial?: CustomerAsset | null;
  clients?: ClientProfile[];
  fixedClientId?: string;
  onClose: () => void;
  onCreate: (asset: Omit<CustomerAsset, 'id'>) => void;
  onUpdate: (id: string, patch: Partial<CustomerAsset>) => void;
}

const AssetFormInner: React.FC<Omit<AssetFormModalProps, 'isOpen'>> = ({
  initial, clients, fixedClientId, onClose, onCreate, onUpdate,
}) => {
  const [form, setForm] = useState({
    clientId: initial?.clientId || fixedClientId || '', name: initial?.name || '',
    brand: initial?.brand || 'Hikvision', model: initial?.model || '', serialNumber: initial?.serialNumber || '',
    category: initial?.category || 'IP Camera', location: initial?.location || '',
    warrantyDate: initial?.warrantyExpiryDate || '2028-01-01', status: (initial?.status || 'ACTIVE') as CustomerAsset['status'],
  });
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetClient = fixedClientId || form.clientId || clients?.[0]?.userId || clients?.[0]?.id || '';
    if (!targetClient || !form.name.trim() || !form.serialNumber.trim()) {
      return toast.error('Client, equipment name, and serial number are required');
    }
    const today = new Date().toISOString().substring(0, 10);
    const base = {
      name: form.name.trim(), brand: form.brand.trim(), model: form.model.trim() || 'Standard',
      serialNumber: form.serialNumber.trim(), category: form.category, warrantyExpiryDate: form.warrantyDate,
      isUnderWarranty: form.warrantyDate >= today, location: form.location.trim() || 'Main Site', status: form.status,
    };
    if (initial) {
      onUpdate(initial.id, base);
      toast.success(`Updated equipment "${form.name}"`);
    } else {
      onCreate({ ...base, clientId: targetClient, installationDate: today });
      toast.success(`Registered "${form.name}"!`);
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 text-xs">
      {!initial && !fixedClientId && clients && (
        <select value={form.clientId} onChange={(e) => set('clientId', e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white" required>
          <option value="">Select Client *</option>
          {clients.map((c) => <option key={c.id} value={c.userId || c.id}>{c.fullName} ({c.clientCode})</option>)}
        </select>
      )}
      <input type="text" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Equipment Name (e.g. Gate 4MP Camera) *" required className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input type="text" value={form.brand} onChange={(e) => set('brand', e.target.value)} placeholder="Brand" className="px-3 py-2 border border-slate-200 rounded-xl" />
        <input type="text" value={form.model} onChange={(e) => set('model', e.target.value)} placeholder="Model (DS-2CD2043)" className="px-3 py-2 border border-slate-200 rounded-xl" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input type="text" value={form.serialNumber} onChange={(e) => set('serialNumber', e.target.value)} placeholder="Serial Number *" required className="px-3 py-2 border border-slate-200 rounded-xl" />
        <select value={form.category} onChange={(e) => set('category', e.target.value)} className="px-3 py-2 border border-slate-200 rounded-xl bg-white">
          <option value="IP Camera">IP Camera</option><option value="NVR">NVR / DVR</option>
          <option value="Networking">PoE / Switch</option><option value="Storage">Storage / HDD</option>
        </select>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input type="text" value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="Install Location" className="px-3 py-2 border border-slate-200 rounded-xl" />
        <input type="date" value={form.warrantyDate} onChange={(e) => set('warrantyDate', e.target.value)} className="px-3 py-2 border border-slate-200 rounded-xl" />
        <select value={form.status} onChange={(e) => set('status', e.target.value as CustomerAsset['status'])} className="px-3 py-2 border border-slate-200 rounded-xl bg-white">
          <option value="ACTIVE">Active</option><option value="UNDER_REPAIR">Under Repair</option><option value="DECOMMISSIONED">Decommissioned</option>
        </select>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
        <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700">{initial ? 'Save Changes' : 'Save Equipment'}</button>
      </div>
    </form>
  );
};

export const AssetFormModal: React.FC<AssetFormModalProps> = (props) => (
  <PopupModal isOpen={props.isOpen} onClose={props.onClose} title={props.initial ? `Edit Equipment • ${props.initial.serialNumber}` : 'Register CCTV Equipment'} subtitle="Enroll or update surveillance hardware details" size="md">
    {props.isOpen && <AssetFormInner key={props.initial?.id ?? 'new'} {...props} />}
  </PopupModal>
);
