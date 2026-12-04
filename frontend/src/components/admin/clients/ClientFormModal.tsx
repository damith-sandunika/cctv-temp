import React, { useState } from 'react';
import { toast } from 'sonner';
import type { ClientProfile, ClientType } from '../../../types/client';
import type { ClientCreateInput } from '../../../store/slices/clientSlice';
import { PopupModal } from '../../common/PopupModal';

interface ClientFormModalProps {
  isOpen: boolean;
  initial?: ClientProfile | null;
  onClose: () => void;
  onCreate: (client: ClientCreateInput) => void;
  onUpdate: (id: string, patch: Partial<ClientProfile>) => void;
}

const ClientFormInner: React.FC<Omit<ClientFormModalProps, 'isOpen'>> = ({ initial, onClose, onCreate, onUpdate }) => {
  const [form, setForm] = useState({
    fullName: initial?.fullName || '', companyName: initial?.companyName || '',
    clientType: (initial?.clientType || 'BUSINESS') as ClientType,
    email: initial?.email || '', phone: initial?.phone || '', address: initial?.address || '',
    status: (initial?.status || 'ACTIVE') as 'ACTIVE' | 'INACTIVE', username: '', password: '',
  });
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim() || !form.email.trim()) {
      return toast.error('Name, email, and phone are required');
    }
    const base = {
      fullName: form.fullName.trim(),
      companyName: form.clientType === 'BUSINESS' ? form.companyName.trim() : undefined,
      clientType: form.clientType, email: form.email.trim(), phone: form.phone.trim(),
      address: form.address.trim(), status: form.status,
    };
    if (initial) {
      onUpdate(initial.id, base);
      toast.success(`Updated client ${form.fullName}`);
    } else {
      onCreate({ ...base, username: form.username.trim() || undefined, password: form.password.trim() || undefined });
      toast.success(`Client ${form.fullName} registered!`);
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 text-xs">
      <div className="grid grid-cols-2 gap-2">
        {(['BUSINESS', 'INDIVIDUAL'] as const).map((t) => (
          <button key={t} type="button" onClick={() => set('clientType', t)} className={`py-2 rounded-xl font-bold border ${form.clientType === t ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-slate-200'}`}>
            {t === 'BUSINESS' ? 'Business' : 'Individual'}
          </button>
        ))}
      </div>
      <input type="text" value={form.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="Full Name *" required className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
      {form.clientType === 'BUSINESS' && (
        <input type="text" value={form.companyName} onChange={(e) => set('companyName', e.target.value)} placeholder="Company Name" className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="Email *" required className="px-3 py-2 border border-slate-200 rounded-xl" />
        <input type="text" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="Phone *" required className="px-3 py-2 border border-slate-200 rounded-xl" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input type="text" value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="Site Address" className="sm:col-span-2 px-3 py-2 border border-slate-200 rounded-xl" />
        <select value={form.status} onChange={(e) => set('status', e.target.value as 'ACTIVE' | 'INACTIVE')} className="px-3 py-2 border border-slate-200 rounded-xl bg-white">
          <option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option>
        </select>
      </div>
      {!initial && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
          <input type="text" value={form.username} onChange={(e) => set('username', e.target.value)} placeholder="Login Username (optional)" className="px-3 py-2 border border-slate-200 rounded-xl" />
          <input type="password" value={form.password} onChange={(e) => set('password', e.target.value)} placeholder="Portal Password" className="px-3 py-2 border border-slate-200 rounded-xl" />
        </div>
      )}
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
        <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700">{initial ? 'Save Changes' : 'Register Client'}</button>
      </div>
    </form>
  );
};

export const ClientFormModal: React.FC<ClientFormModalProps> = (props) => (
  <PopupModal isOpen={props.isOpen} onClose={props.onClose} title={props.initial ? `Edit Client • ${props.initial.clientCode}` : 'Add New Client'} subtitle="Manage commercial or residential client details & portal access" size="md">
    {props.isOpen && <ClientFormInner key={props.initial?.id ?? 'new'} {...props} />}
  </PopupModal>
);
