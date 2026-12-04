import React from 'react';
import type { ServiceType, TicketPriority } from '../../../types/ticket';

interface Step2IssueDetailsProps {
  serviceType: ServiceType;
  onServiceTypeChange: (val: ServiceType) => void;
  title: string;
  onTitleChange: (val: string) => void;
  description: string;
  onDescriptionChange: (val: string) => void;
  priority: TicketPriority;
  onPriorityChange: (val: TicketPriority) => void;
  onNext: () => void;
}

const SERVICE_TYPES: Array<{ id: ServiceType; label: string }> = [
  { id: 'REPAIR_FIX', label: 'Repair / Fix' },
  { id: 'MAINTENANCE', label: 'Maintenance' },
  { id: 'INSTALLATION', label: 'Installation' },
  { id: 'INSPECTION', label: 'Inspection' },
];

const PRIORITIES: Array<{ id: TicketPriority; label: string }> = [
  { id: 'LOW', label: 'Low' },
  { id: 'MEDIUM', label: 'Medium' },
  { id: 'HIGH', label: 'High' },
  { id: 'CRITICAL', label: 'Critical' },
];

export const Step2IssueDetails: React.FC<Step2IssueDetailsProps> = ({
  serviceType,
  onServiceTypeChange,
  title,
  onTitleChange,
  description,
  onDescriptionChange,
  priority,
  onPriorityChange,
  onNext,
}) => {
  const isValid = title.trim().length > 3 && description.trim().length > 5;

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">2. Describe the Issue</h3>
        <p className="text-xs text-slate-500">Specify service category, symptom title and urgency</p>
      </div>
      <div>
        <label className="text-xs font-bold text-slate-600 uppercase mb-1.5 block">Service Type</label>
        <div className="flex flex-wrap gap-2">
          {SERVICE_TYPES.map((t) => (
            <button key={t.id} type="button" onClick={() => onServiceTypeChange(t.id)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${serviceType === t.id ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="text-xs font-bold text-slate-600 uppercase mb-1 block">Issue Title *</label>
        <input type="text" value={title} onChange={(e) => onTitleChange(e.target.value)} placeholder="e.g. Front Gate camera feed is dark at night" className="w-full px-3 py-2 rounded-xl border text-xs" />
      </div>
      <div>
        <label className="text-xs font-bold text-slate-600 uppercase mb-1 block">Description *</label>
        <textarea rows={3} value={description} onChange={(e) => onDescriptionChange(e.target.value)} placeholder="Describe symptoms, LED indicators or cable conditions..." className="w-full px-3 py-2 rounded-xl border text-xs" />
      </div>
      <div>
        <label className="text-xs font-bold text-slate-600 uppercase mb-1.5 block">Priority Level</label>
        <div className="flex gap-2">
          {PRIORITIES.map((p) => (
            <button key={p.id} type="button" onClick={() => onPriorityChange(p.id)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${priority === p.id ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 border-slate-200'}`}>
              {p.label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex justify-end pt-3 border-t border-slate-100">
        <button type="button" disabled={!isValid} onClick={onNext} className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold disabled:opacity-40 hover:bg-blue-700">Next: Supporting Info →</button>
      </div>
    </div>
  );
};
