import React, { useState } from 'react';
import { toast } from 'sonner';
import type { Technician, TechnicianStatus } from '../../../types/technician';
import type { TechnicianCreateInput } from '../../../store/slices/technicianSlice';
import { PopupModal } from '../../common/PopupModal';

interface TechnicianFormModalProps {
  isOpen: boolean;
  initial?: Technician | null;
  onClose: () => void;
  onCreate: (tech: TechnicianCreateInput) => void;
  onUpdate: (id: string, patch: Partial<Technician>) => void;
}

const TechnicianFormInner: React.FC<Omit<TechnicianFormModalProps, 'isOpen'>> = ({ initial, onClose, onCreate, onUpdate }) => {
  const [form, setForm] = useState({
    fullName: initial?.fullName || '', email: initial?.email || '', phone: initial?.phone || '',
    specialization: initial?.specialization || 'IP CCTV & Network Infrastructure', nicNumber: initial?.nicNumber || '',
    status: (initial?.status || 'AVAILABLE') as TechnicianStatus, username: '', password: '',
  });
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim() || !form.email.trim()) {
      return toast.error('Full name, email, and phone are required');
    }
    if (initial) {
      onUpdate(initial.id, { fullName: form.fullName.trim(), email: form.email.trim(), phone: form.phone.trim(), specialization: form.specialization, nicNumber: form.nicNumber, status: form.status });
      toast.success(`Updated technician ${form.fullName}`);
    } else {
      onCreate({
        fullName: form.fullName.trim(), email: form.email.trim(), phone: form.phone.trim(), specialization: form.specialization,
        nicNumber: form.nicNumber, status: form.status, username: form.username.trim() || undefined, password: form.password.trim() || undefined,
      });
      toast.success(`Technician ${form.fullName} added to service team!`);
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 text-xs">
      <input type="text" value={form.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="Full Name *" required className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input type="text" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="Phone *" required className="px-3 py-2 border border-slate-200 rounded-xl" />
        <input type="text" value={form.nicNumber} onChange={(e) => set('nicNumber', e.target.value)} placeholder="NIC Number" className="px-3 py-2 border border-slate-200 rounded-xl" />
      </div>
      <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="Email Address *" required className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input type="text" value={form.specialization} onChange={(e) => set('specialization', e.target.value)} placeholder="Specialization" className="px-3 py-2 border border-slate-200 rounded-xl" />
        <select value={form.status} onChange={(e) => set('status', e.target.value as TechnicianStatus)} className="px-3 py-2 border border-slate-200 rounded-xl bg-white">
          <option value="AVAILABLE">Available</option><option value="ON_ASSIGNMENT">On Assignment</option><option value="OFFLINE">Offline</option>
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
        <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700">{initial ? 'Save Changes' : 'Save Technician'}</button>
      </div>
    </form>
  );
};

export const TechnicianFormModal: React.FC<TechnicianFormModalProps> = (props) => (
  <PopupModal isOpen={props.isOpen} onClose={props.onClose} title={props.initial ? `Edit Technician • ${props.initial.employeeId}` : 'Add Field Technician'} subtitle="Manage certified technician & login credentials" size="md">
    {props.isOpen && <TechnicianFormInner key={props.initial?.id ?? 'new'} {...props} />}
  </PopupModal>
);
