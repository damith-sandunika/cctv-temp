import React from 'react';
import type { SelectedCartItem } from './SelectProductsStep';
import type { ProductRequestPurpose } from '../../../types/productRequest';

interface RequestReviewStepProps {
  items: SelectedCartItem[];
  purposes: Record<string, ProductRequestPurpose>;
  requirements: Record<string, string>;
  isSubmitting: boolean;
  onSubmit: () => void;
}

export const RequestReviewStep: React.FC<RequestReviewStepProps> = ({
  items,
  purposes,
  requirements,
  isSubmitting,
  onSubmit,
}) => {
  const totalEstimatedCost = items.reduce((sum, item) => sum + item.product.unitPrice * item.quantity, 0);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-bold text-slate-800">3. Review and Submit Request</h3>
        <p className="text-xs text-slate-500">Confirm items before dispatching to SL Solutions inventory</p>
      </div>

      <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl bg-white overflow-hidden text-xs">
        {items.map(({ product, quantity }) => (
          <div key={product.id} className="p-4 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-slate-800">{product.name}</h4>
              <p className="text-slate-500">
                Purpose: <span className="font-semibold text-blue-600">{purposes[product.id] || 'NEW_INSTALLATION'}</span> • Qty: {quantity}
              </p>
              {requirements[product.id] && <p className="text-slate-400 mt-0.5">Note: {requirements[product.id]}</p>}
            </div>
            <span className="font-bold text-slate-800">
              LKR {(product.unitPrice * quantity).toLocaleString()}
            </span>
          </div>
        ))}

        <div className="p-4 bg-slate-50 flex justify-between items-center font-bold text-sm text-slate-800">
          <span>Total Estimated Value</span>
          <span className="text-blue-600">LKR {totalEstimatedCost.toLocaleString()}</span>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={onSubmit}
          className="px-8 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-xs"
        >
          {isSubmitting ? 'Submitting...' : 'Confirm & Submit Product Request'}
        </button>
      </div>
    </div>
  );
};
