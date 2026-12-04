import React, { useState } from 'react';
import { UploadCloud } from 'lucide-react';

interface Step3SupportingInfoProps {
  startDate: string;
  onStartDateChange: (d: string) => void;
  errorMessage: string;
  onErrorMessageChange: (m: string) => void;
  notes: string;
  onNotesChange: (n: string) => void;
  onNext: () => void;
}

export const Step3SupportingInfo: React.FC<Step3SupportingInfoProps> = ({
  startDate, onStartDateChange, errorMessage, onErrorMessageChange, notes, onNotesChange, onNext,
}) => {
  const [attachedNames, setAttachedNames] = useState<string[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).map((f) => f.name);
    if (files.length > 0) setAttachedNames(files);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-bold text-slate-800">3. Additional &amp; Supporting Information</h3>
        <p className="text-xs text-slate-500 mt-0.5">Provide error codes or attach photos of faulty cameras</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-bold text-slate-600 uppercase mb-1.5 block">When did this issue start?</label>
          <input type="date" value={startDate} onChange={(e) => onStartDateChange(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500/20 focus:outline-none" />
        </div>
        <div>
          <label className="text-xs font-bold text-slate-600 uppercase mb-1.5 block">Any on-screen error codes?</label>
          <input type="text" value={errorMessage} onChange={(e) => onErrorMessageChange(e.target.value)} placeholder="e.g. Video Loss, IPC Offline" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500/20 focus:outline-none" />
        </div>
      </div>
      <div>
        <label className="text-xs font-bold text-slate-600 uppercase mb-1.5 block">Attach Photos (Optional)</label>
        <label className="p-6 sm:p-8 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-center bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer">
          <UploadCloud className="w-8 h-8 text-blue-500 mb-2" />
          <p className="text-xs font-bold text-slate-700">
            {attachedNames.length > 0 ? `Selected: ${attachedNames.join(', ')}` : 'Click to attach photos of physical damage or NVR screen'}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">PNG, JPG up to 10MB</p>
          <input type="file" multiple accept="image/*" onChange={handleFileChange} className="hidden" />
        </label>
      </div>
      <div>
        <label className="text-xs font-bold text-slate-600 uppercase mb-1.5 block">Special Access Notes</label>
        <input type="text" value={notes} onChange={(e) => onNotesChange(e.target.value)} placeholder="e.g. Ladder required; gate security pass needed" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500/20 focus:outline-none" />
      </div>
      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button type="button" onClick={onNext} className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700">Review &amp; Submit →</button>
      </div>
    </div>
  );
};
