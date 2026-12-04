import React, { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { toast } from 'sonner';
import { authService } from '../../../services/authService';
import { notifyApiError } from '../../../utils/apiError';

export const ChangePasswordForm: React.FC = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) return toast.error('New password must be at least 6 characters');
    setSaving(true);
    try {
      await authService.changePassword(currentPassword, newPassword);
      toast.success('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      notifyApiError(err, 'Failed to update password');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="pt-3 border-t border-slate-200 space-y-2.5">
      <h4 className="font-bold text-slate-700 flex items-center gap-1.5 text-xs">
        <KeyRound className="w-3.5 h-3.5 text-blue-600" /> Change Account Password
      </h4>
      <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required placeholder="Current Password" className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs" />
      <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={6} placeholder="New Password (min 6 chars)" className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs" />
      <button type="submit" disabled={saving} className="w-full py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 disabled:opacity-60">
        {saving ? 'Updating...' : 'Update Password'}
      </button>
    </form>
  );
};
