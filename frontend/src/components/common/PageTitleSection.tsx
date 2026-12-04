import React, { type ReactNode } from 'react';
import { BackNavButton } from './BackNavButton';

export interface PageTitleSectionProps {
  pageTitle: string;
  pageSubtitle?: string;
  headerActions?: ReactNode;
  onBack?: () => void;
}

export const PageTitleSection: React.FC<PageTitleSectionProps> = ({ pageTitle, pageSubtitle, headerActions, onBack }) => {
  return (
    <div className="mb-5 relative z-10 w-full">
      <div className="bg-white rounded-xl p-4 sm:p-5 shadow-xs border border-slate-200 relative flex flex-col md:flex-row md:items-center justify-between gap-3.5 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none select-none">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-blue-50/80 to-transparent" />
          <div className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 items-center opacity-60">
            <div className="w-24 h-24 bg-blue-100/50 rotate-45 translate-x-12 rounded-lg" />
            <div className="w-36 h-36 bg-blue-200/50 rotate-45 translate-x-6 -ml-8 rounded-xl" />
            <div className="w-48 h-48 bg-blue-300/40 rotate-45 -ml-12 rounded-2xl" />
          </div>
        </div>
        <div className="relative z-10 w-full flex-1 min-w-0 flex items-start sm:items-center gap-3">
          <BackNavButton onBack={onBack} />
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight capitalize leading-snug">{pageTitle}</h1>
            {pageSubtitle && <p className="text-slate-500 text-xs sm:text-sm font-medium mt-0.5">{pageSubtitle}</p>}
          </div>
        </div>
        {headerActions && (
          <div className="relative z-10 flex flex-wrap items-center gap-2 w-full md:w-auto shrink-0">
            {headerActions}
          </div>
        )}
      </div>
    </div>
  );
};
