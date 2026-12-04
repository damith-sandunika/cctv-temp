import React, { useState } from 'react';
import { Plus, Camera } from 'lucide-react';
import { toast } from 'sonner';
import { useAppDataStore } from '../../store/appDataStore';
import type { ClientProfile, CustomerAsset } from '../../types/client';
import { PageTitleSection } from '../../components/common/PageTitleSection';
import { SearchInput } from '../../components/common/SearchInput';
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal';
import { AssetFormModal } from '../../components/common/AssetFormModal';
import { ClientListTable } from '../../components/admin/clients/ClientListTable';
import { ClientFormModal } from '../../components/admin/clients/ClientFormModal';
import { ViewClientModal } from '../../components/admin/clients/ViewClientModal';

type DeleteTarget = { kind: 'client'; item: ClientProfile } | { kind: 'asset'; item: CustomerAsset } | null;

export const AdminClientsPage: React.FC = () => {
  const {
    clients, clientAssets, addClient, updateClient, deleteClient,
    addCustomerAsset, updateCustomerAsset, deleteCustomerAsset,
  } = useAppDataStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [isClientOpen, setIsClientOpen] = useState(false);
  const [editClient, setEditClient] = useState<ClientProfile | null>(null);
  const [viewClient, setViewClient] = useState<ClientProfile | null>(null);
  const [isAssetOpen, setIsAssetOpen] = useState(false);
  const [editAsset, setEditAsset] = useState<CustomerAsset | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);

  const filtered = clients.filter(
    (c) =>
      c.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.clientCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.companyName && c.companyName.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === 'client') {
      deleteClient(deleteTarget.item.id);
      toast.success(`Deleted client ${deleteTarget.item.fullName}`);
    } else {
      deleteCustomerAsset(deleteTarget.item.id);
      toast.success(`Removed equipment ${deleteTarget.item.name}`);
    }
  };

  return (
    <div className="w-full space-y-6">
      <PageTitleSection
        pageTitle="Client & Account Management"
        pageSubtitle="Manage corporate/residential clients, portal credentials, and CCTV equipment"
        headerActions={
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => { setEditAsset(null); setIsAssetOpen(true); }} className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer">
              <Camera className="w-4 h-4 text-blue-600" /> <span>Assign CCTV Device</span>
            </button>
            <button type="button" onClick={() => { setEditClient(null); setIsClientOpen(true); }} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 flex items-center gap-1.5 shadow-2xs cursor-pointer">
              <Plus className="w-4 h-4" /> <span>Add New Client</span>
            </button>
          </div>
        }
      />
      <div className="w-full sm:w-80">
        <SearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search clients by name, code..." />
      </div>
      <ClientListTable
        clients={filtered}
        onView={setViewClient}
        onEdit={(c) => { setEditClient(c); setIsClientOpen(true); }}
        onDelete={(c) => setDeleteTarget({ kind: 'client', item: c })}
      />
      <ClientFormModal isOpen={isClientOpen} initial={editClient} onClose={() => { setIsClientOpen(false); setEditClient(null); }} onCreate={addClient} onUpdate={updateClient} />
      <ViewClientModal
        client={viewClient}
        assets={clientAssets}
        onClose={() => setViewClient(null)}
        onEditClient={(c) => { setEditClient(c); setIsClientOpen(true); }}
        onEditAsset={(a) => { setEditAsset(a); setIsAssetOpen(true); }}
        onDeleteAsset={(a) => setDeleteTarget({ kind: 'asset', item: a })}
      />
      <AssetFormModal isOpen={isAssetOpen} initial={editAsset} clients={clients} onClose={() => { setIsAssetOpen(false); setEditAsset(null); }} onCreate={addCustomerAsset} onUpdate={updateCustomerAsset} />
      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        itemName={deleteTarget ? (deleteTarget.kind === 'client' ? `${deleteTarget.item.fullName} (${deleteTarget.item.clientCode})` : `${deleteTarget.item.name} (${deleteTarget.item.serialNumber})`) : ''}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};
