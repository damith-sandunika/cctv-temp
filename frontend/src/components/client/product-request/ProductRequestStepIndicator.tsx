import React from 'react';
import { Check } from 'lucide-react';

interface ProductRequestStepIndicatorProps {
  currentStep: number;
}

const STEPS = [
  { step: 1, title: 'Choose Products' },
  { step: 2, title: 'Request Details' },
  { step: 3, title: 'Review & Submit' },
];

export const ProductRequestStepIndicator: React.FC<ProductRequestStepIndicatorProps> = ({ currentStep }) => {
  return (
    <div className="w-full bg-white rounded-2xl p-4 border border-slate-100 shadow-2xs mb-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
        {STEPS.map((s) => {
          const isDone = currentStep > s.step;
          const isCurrent = currentStep === s.step;
          return (
            <div
              key={s.step}
              className={`flex items-center gap-2.5 p-2 rounded-xl transition-all ${isCurrent ? 'bg-blue-50/80' : ''}`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                  isDone
                    ? 'bg-blue-600 text-white'
                    : isCurrent
                    ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {isDone ? <Check className="w-3.5 h-3.5" /> : s.step}
              </div>
              <span className={`text-xs font-semibold truncate ${isCurrent ? 'text-blue-700' : 'text-slate-600'}`}>
                {s.title}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
