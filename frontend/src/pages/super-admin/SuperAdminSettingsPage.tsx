import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Database, ShieldCheck, Bell, Save } from 'lucide-react';
import { PageTitleSection } from '../../components/common/PageTitleSection';
import { useAppDataStore } from '../../store/appDataStore';
import type { SystemSettingsPayload } from '../../services/portalApi';

const SettingsGrid: React.FC<{
  settings: SystemSettingsPayload;
  backendConnected: boolean;
  onSave: (next: SystemSettingsPayload) => Promise<void>;
}> = ({ settings, backendConnected, onSave }) => {
  const [jwtExpiryHours, setJwtExpiryHours] = useState(String(settings.jwtExpiryHours));
  const [backupFrequency, setBackupFrequency] = useState(settings.backupFrequency);
  const [emailAlerts, setEmailAlerts] = useState(settings.emailAlerts);
  const [lowStockThreshold, setLowStockThreshold] = useState(String(settings.lowStockThreshold));

  const handleSave = async () => {
    await onSave({
      jwtExpiryHours: Number(jwtExpiryHours) || 24,
      backupFrequency,
      emailAlerts,
      lowStockThreshold: Number(lowStockThreshold) || 5,
    });
    toast.success(`Settings saved! Low stock threshold: ${lowStockThreshold} units.`);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-2xs space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-blue-600" />
          <h3 className="text-sm font-bold text-slate-800">Security &amp; Authentication</h3>
        </div>
        <div>
          <label className="text-xs font-bold text-slate-600 uppercase mb-1 block">JWT Expiry (Hours)</label>
          <input type="number" value={jwtExpiryHours} onChange={(e) => setJwtExpiryHours(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs" />
        </div>
        <p className="text-xs text-slate-500 bg-slate-50 p-2 rounded-xl border">BCrypt 10 rounds enabled with Spring Security JWT validation.</p>
      </div>
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-2xs space-y-3">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-indigo-600" />
          <h3 className="text-sm font-bold text-slate-800">Database &amp; Automated Backups</h3>
        </div>
        <div className={`p-2 rounded-xl text-xs font-bold border ${backendConnected ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
          {settings.databaseStatus || 'File-Backed Persistent Store'}
        </div>
        <div>
          <label className="text-xs font-bold text-slate-600 uppercase mb-1 block">Backup Schedule</label>
          <select value={backupFrequency} onChange={(e) => setBackupFrequency(e.target.value)} className="w-full px-3 py-1.5 border rounded-xl text-xs bg-white">
            <option value="HOURLY">Every 6 Hours</option>
            <option value="DAILY">Daily at 02:00 AM</option>
            <option value="WEEKLY">Weekly Full Snapshot</option>
          </select>
        </div>
      </div>
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-2xs space-y-3 md:col-span-2">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-amber-600" />
          <h3 className="text-sm font-bold text-slate-800">Notifications &amp; Alerts</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl">
            <span className="font-bold text-slate-800">Email Notifications (SMTP)</span>
            <input type="checkbox" checked={emailAlerts} onChange={(e) => setEmailAlerts(e.target.checked)} className="w-4 h-4 text-blue-600 rounded" />
          </div>
          <div className="p-2.5 bg-slate-50 rounded-xl flex items-center justify-between gap-2">
            <span className="font-bold text-slate-800 whitespace-nowrap">Low Stock Trigger:</span>
            <input type="number" value={lowStockThreshold} onChange={(e) => setLowStockThreshold(e.target.value)} className="w-20 px-2 py-1 border rounded-lg bg-white" />
          </div>
        </div>
        <div className="pt-2 flex justify-end">
          <button type="button" onClick={handleSave} className="w-full sm:w-auto px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 flex items-center justify-center gap-2">
            <Save className="w-4 h-4" /> <span>Save System Settings</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const SuperAdminSettingsPage: React.FC = () => {
  const { systemSettings, backendConnected, loadSystemSettings, updateSystemSettings } = useAppDataStore();
  useEffect(() => { void loadSystemSettings(); }, [loadSystemSettings]);

  const formKey = `${backendConnected}-${systemSettings.jwtExpiryHours}-${systemSettings.backupFrequency}-${systemSettings.lowStockThreshold}`;
  return (
    <div className="w-full space-y-6">
      <PageTitleSection pageTitle="System Governance & Infrastructure Settings" pageSubtitle="Manage global parameters, database retention, and alert dispatches" />
      <SettingsGrid key={formKey} settings={systemSettings} backendConnected={backendConnected} onSave={updateSystemSettings} />
    </div>
  );
};
