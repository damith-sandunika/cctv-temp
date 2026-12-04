import React from 'react';
import { Eye, Pencil, Trash2 } from 'lucide-react';

interface ActionIconGroupProps {
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  viewTitle?: string;
  editTitle?: string;
  deleteTitle?: string;
  canEdit?: boolean;
  canDelete?: boolean;
  children?: React.ReactNode;
}

export const ActionIconGroup: React.FC<ActionIconGroupProps> = ({
  onView,
  onEdit,
  onDelete,
  viewTitle = 'View Details',
  editTitle = 'Edit',
  deleteTitle = 'Delete',
  canEdit = true,
  canDelete = true,
  children,
}) => {
  return (
    <div className="inline-flex items-center justify-end gap-1">
      {children}
      {onView && (
        <button
          type="button"
          onClick={onView}
          title={viewTitle}
          aria-label={viewTitle}
          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
        >
          <Eye className="w-4 h-4" />
        </button>
      )}
      {onEdit && canEdit && (
        <button
          type="button"
          onClick={onEdit}
          title={editTitle}
          aria-label={editTitle}
          className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition-colors cursor-pointer"
        >
          <Pencil className="w-4 h-4" />
        </button>
      )}
      {onDelete && canDelete && (
        <button
          type="button"
          onClick={onDelete}
          title={deleteTitle}
          aria-label={deleteTitle}
          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
