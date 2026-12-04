import React from 'react';
import type { CustomerAsset } from '../../../types/client';
import type { ServiceType, TicketPriority } from '../../../types/ticket';
import { StatusBadge } from '../../common/StatusBadge';

interface Step4ReviewSubmitProps {
  asset: CustomerAsset;
  serviceType: ServiceType;
  title: string;
  description: string;
  priority: TicketPriority;
  startDate: string;
  errorMessage?: string;
  notes?: string;
  isSubmitting: boolean;
  onSubmit: () => void;
}

export const Step4ReviewSubmit: React.FC<Step4ReviewSubmitProps> = ({
  asset,
  serviceType,
  title,
  description,
  priority,
  startDate,
  errorMessage,
  notes,
  isSubmitting,
  onSubmit,
}) => {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-bold text-slate-800">4. Review Service Request</h3>
        <p className="text-xs text-slate-500 mt-0.5">Please check the details before submitting your ticket</p>
      </div>

      <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-3 text-xs">
        <div className="flex justify-between items-center pb-2 border-b border-slate-200">
          <span className="font-bold text-slate-700">Selected Product</span>
          <span className="font-semibold text-blue-600">{asset.name} ({asset.model})</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-500">Service Category</span>
          <span className="font-semibold text-slate-800">{serviceType}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-500">Priority</span>
          <StatusBadge status={priority} />
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-500">First Observed Date</span>
          <span className="font-medium text-slate-700">{startDate || 'Today'}</span>
        </div>
        {errorMessage && (
          <div className="flex justify-between items-center">
            <span className="text-slate-500">Reported Code</span>
            <span className="font-mono font-bold text-rose-600">{errorMessage}</span>
          </div>
        )}
      </div>

      <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-2">
        <h4 className="text-xs font-bold text-slate-700">Problem Summary</h4>
        <p className="text-xs font-bold text-slate-900">{title}</p>
        <p className="text-xs text-slate-600 leading-relaxed">{description}</p>
        {notes && <p className="text-xs text-slate-500 italic mt-2">Note: {notes}</p>}
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={onSubmit}
          className="px-8 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-xs transition-colors"
        >
          {isSubmitting ? 'Creating Ticket...' : 'Confirm & Submit Ticket'}
        </button>
      </div>
    </div>
  );
};
