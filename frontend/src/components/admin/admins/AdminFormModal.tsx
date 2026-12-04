import React, { useState } from 'react';
import { toast } from 'sonner';
import type { AdminUserAccount } from '../../../services/portalApi';
import { PopupModal } from '../../common/PopupModal';

interface AdminFormModalProps {
  isOpen: boolean;
  initial?: AdminUserAccount | null;
  onClose: () => void;
  onCreate: (payload: { username: string; fullName: string; email: string; password: string; role: string }) => void;
  onUpdate: (id: string, payload: { fullName?: string; email?: string; role?: string; password?: string }) => void;
}

const AdminFormInner: React.FC<Omit<AdminFormModalProps, 'isOpen'>> = ({ initial, onClose, onCreate, onUpdate }) => {
  const [username, setUsername] = useState(initial?.username || '');
  const [fullName, setFullName] = useState(initial?.name || '');
  const [email, setEmail] = useState(initial?.email || '');
  const [password, setPassword] = useState(initial ? '' : 'staff123');
  const [role, setRole] = useState(initial?.role === 'Super Admin' ? 'ROLE_SUPER_ADMIN' : 'ROLE_ADMIN');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || (!initial && !username.trim())) {
      return toast.error('Username, full name, and email are required');
    }
    if (!initial && password.length < 6) return toast.error('Password must be at least 6 characters');
    if (initial) {
      onUpdate(initial.id, { fullName: fullName.trim(), email: email.trim(), role, password: password.trim() || undefined });
      toast.success(`Updated staff account @${initial.username}`);
    } else {
      onCreate({ username: username.trim(), fullName: fullName.trim(), email: email.trim(), password, role });
      toast.success(`Staff account @${username} created!`);
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 text-xs">
      <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full Name *" required className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input type="text" value={username} disabled={Boolean(initial)} onChange={(e) => setUsername(e.target.value)} placeholder="Username *" required className="px-3 py-2 border border-slate-200 rounded-xl disabled:bg-slate-100" />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required={!initial} placeholder={initial ? 'New Password (optional)' : 'Password *'} className="px-3 py-2 border border-slate-200 rounded-xl" />
      </div>
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address *" required className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
      <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white">
        <option value="ROLE_ADMIN">Operations Admin / Staff</option>
        <option value="ROLE_SUPER_ADMIN">Super Admin</option>
      </select>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
        <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700">{initial ? 'Save Changes' : 'Create Account'}</button>
      </div>
    </form>
  );
};

export const AdminFormModal: React.FC<AdminFormModalProps> = (props) => (
  <PopupModal isOpen={props.isOpen} onClose={props.onClose} title={props.initial ? `Edit Staff • @${props.initial.username}` : 'Create Staff Account'} subtitle="Provision or update administrator access" size="md">
    {props.isOpen && <AdminFormInner key={props.initial?.id ?? 'new'} {...props} />}
  </PopupModal>
);
