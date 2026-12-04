import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export const DataTablePagination: React.FC<PaginationProps> = ({
  currentPage, totalPages, totalItems, pageSize, onPageChange,
}) => {
  if (totalItems === 0) return null;
  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="px-4 sm:px-5 py-3.5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
      <span>
        Showing <strong className="text-slate-700">{startItem}</strong> to{' '}
        <strong className="text-slate-700">{endItem}</strong> of{' '}
        <strong className="text-slate-700">{totalItems}</strong> entries
      </span>
      <div className="flex items-center gap-1">
        <button type="button" disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)} className="p-1.5 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="px-3 font-semibold text-slate-700">Page {currentPage} of {Math.max(1, totalPages)}</span>
        <button type="button" disabled={currentPage >= totalPages} onClick={() => onPageChange(currentPage + 1)} className="p-1.5 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
