import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useAppDataStore } from '../../store/appDataStore';
import type { Technician, TechnicianStatus } from '../../types/technician';
import { PageTitleSection } from '../../components/common/PageTitleSection';
import { SearchInput } from '../../components/common/SearchInput';
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal';
import { TechnicianListTable } from '../../components/admin/technicians/TechnicianListTable';
import { TechnicianFormModal } from '../../components/admin/technicians/TechnicianFormModal';
import { ViewTechnicianModal } from '../../components/admin/technicians/ViewTechnicianModal';

export const AdminTechniciansPage: React.FC = () => {
  const { technicians, addTechnician, updateTechnician, updateTechnicianStatus, deleteTechnician } = useAppDataStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<Technician | null>(null);
  const [viewItem, setViewItem] = useState<Technician | null>(null);
  const [deleteItem, setDeleteItem] = useState<Technician | null>(null);

  const filtered = technicians.filter(
    (t) =>
      t.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.specialization.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleToggleStatus = (id: string, current: TechnicianStatus) => {
    const nextStatus: TechnicianStatus = current === 'AVAILABLE' ? 'ON_ASSIGNMENT' : current === 'ON_ASSIGNMENT' ? 'OFFLINE' : 'AVAILABLE';
    updateTechnicianStatus(id, nextStatus);
  };

  return (
    <div className="w-full space-y-6">
      <PageTitleSection
        pageTitle="Technician Management & Field Staff"
        pageSubtitle="Manage service technicians, certifications, real-time presence, and assignment workloads"
        headerActions={
          <button
            type="button"
            onClick={() => { setEditItem(null); setIsFormOpen(true); }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Technician</span>
          </button>
        }
      />

      <div className="w-full sm:w-80">
        <SearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search technicians by name or ID..." />
      </div>

      <TechnicianListTable
        technicians={filtered}
        onStatusToggle={handleToggleStatus}
        onView={setViewItem}
        onEdit={(t) => { setEditItem(t); setIsFormOpen(true); }}
        onDelete={setDeleteItem}
      />

      <TechnicianFormModal
        isOpen={isFormOpen}
        initial={editItem}
        onClose={() => { setIsFormOpen(false); setEditItem(null); }}
        onCreate={addTechnician}
        onUpdate={updateTechnician}
      />
      <ViewTechnicianModal technician={viewItem} onClose={() => setViewItem(null)} onEdit={(t) => { setEditItem(t); setIsFormOpen(true); }} />
      <ConfirmDeleteModal
        isOpen={Boolean(deleteItem)}
        onClose={() => setDeleteItem(null)}
        itemName={deleteItem ? `${deleteItem.fullName} (${deleteItem.employeeId})` : ''}
        onConfirm={() => {
          if (!deleteItem) return;
          deleteTechnician(deleteItem.id);
          toast.success(`Removed technician ${deleteItem.fullName}`);
        }}
      />
    </div>
  );
};
