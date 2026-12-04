import React from 'react';
import { Camera, CheckCircle2, Wrench } from 'lucide-react';
import type { CustomerAsset } from '../../../types/client';

interface Step1ProductSelectProps {
  assets: CustomerAsset[];
  selectedId: string;
  onSelect: (id: string) => void;
  onNext: () => void;
}

export const Step1ProductSelect: React.FC<Step1ProductSelectProps> = ({ assets, selectedId, onSelect, onNext }) => {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-bold text-slate-800">1. Select CCTV Equipment</h3>
        <p className="text-xs text-slate-500 mt-0.5">Choose a registered device or select general site support</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {assets.map((asset) => {
          const isSelected = asset.id === selectedId;
          return (
            <div
              key={asset.id}
              onClick={() => onSelect(asset.id)}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                isSelected ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-500/20 shadow-xs' : 'border-slate-200/80 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500"><Camera className="w-5 h-5" /></div>
                {isSelected && <CheckCircle2 className="w-5 h-5 text-blue-600" />}
              </div>
              <p className="text-[11px] font-bold text-blue-600 uppercase mt-3">{asset.brand}</p>
              <h4 className="text-sm font-bold text-slate-800 line-clamp-1">{asset.name}</h4>
              <p className="text-xs font-mono text-slate-500 mt-0.5">{asset.model}</p>
              <span className="inline-block mt-2 text-[11px] text-slate-400">{asset.location}</span>
            </div>
          );
        })}

        <div
          onClick={() => onSelect('GENERAL')}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            selectedId === 'GENERAL' ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-500/20 shadow-xs' : 'border-dashed border-slate-300 bg-slate-50/50 hover:border-slate-400'
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600"><Wrench className="w-5 h-5" /></div>
            {selectedId === 'GENERAL' && <CheckCircle2 className="w-5 h-5 text-blue-600" />}
          </div>
          <p className="text-[11px] font-bold text-slate-500 uppercase mt-3">General Support</p>
          <h4 className="text-sm font-bold text-slate-800">Unlisted / General CCTV Site Issue</h4>
          <p className="text-xs text-slate-400 mt-0.5">Wiring, power backup or new setup</p>
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button type="button" disabled={!selectedId} onClick={onNext} className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold disabled:opacity-40 hover:bg-blue-700">
          Continue to Issue Details →
        </button>
      </div>
    </div>
  );
};
