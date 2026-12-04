import React from 'react';
import type { ProductRequestPurpose } from '../../../types/productRequest';
import type { SelectedCartItem } from './SelectProductsStep';

interface RequestDetailsStepProps {
  items: SelectedCartItem[];
  purposes: Record<string, ProductRequestPurpose>;
  requirements: Record<string, string>;
  onPurposeChange: (prodId: string, p: ProductRequestPurpose) => void;
  onRequirementChange: (prodId: string, req: string) => void;
  onNext: () => void;
}

const PURPOSE_OPTIONS: Array<{ id: ProductRequestPurpose; label: string }> = [
  { id: 'NEW_INSTALLATION', label: 'New Installation' },
  { id: 'REPLACEMENT', label: 'Replacement' },
  { id: 'UPGRADE', label: 'Upgrade' },
  { id: 'EXPANSION', label: 'Expansion' },
];

export const RequestDetailsStep: React.FC<RequestDetailsStepProps> = ({
  items,
  purposes,
  requirements,
  onPurposeChange,
  onRequirementChange,
  onNext,
}) => {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-bold text-slate-800">2. Request Purpose & Requirements</h3>
        <p className="text-xs text-slate-500">Provide usage justification for administrator review</p>
      </div>

      <div className="space-y-4">
        {items.map(({ product, quantity }) => (
          <div key={product.id} className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-3">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="text-xs font-bold text-slate-800">{product.name}</h4>
                <p className="text-[11px] font-mono text-slate-400">{product.model} • Qty: {quantity}</p>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 uppercase mb-1.5 block">Purpose / Usage</label>
              <div className="flex flex-wrap gap-2">
                {PURPOSE_OPTIONS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onPurposeChange(product.id, p.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
                      (purposes[product.id] || 'NEW_INSTALLATION') === p.id
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 uppercase mb-1 block">Specific Notes / Location</label>
              <input
                type="text"
                value={requirements[product.id] || ''}
                onChange={(e) => onRequirementChange(product.id, e.target.value)}
                placeholder="e.g. For second branch entrance gate"
                className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button type="button" onClick={onNext} className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700">
          Review & Submit →
        </button>
      </div>
    </div>
  );
};
