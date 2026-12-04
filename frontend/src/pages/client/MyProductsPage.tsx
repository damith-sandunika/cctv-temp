import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useAppDataStore } from '../../store/appDataStore';
import { useAuthStore } from '../../store/authStore';
import type { CustomerAsset } from '../../types/client';
import { PageTitleSection } from '../../components/common/PageTitleSection';
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal';
import { AssetFormModal } from '../../components/common/AssetFormModal';
import { ProductSummaryCards } from '../../components/client/products/ProductSummaryCards';
import { ProductFilterBar } from '../../components/client/products/ProductFilterBar';
import { ProductCardItem } from '../../components/client/products/ProductCardItem';
import { ProductDetailModal } from '../../components/client/products/ProductDetailModal';

export const MyProductsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { clientAssets, addCustomerAsset, updateCustomerAsset, deleteCustomerAsset } = useAppDataStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [viewAsset, setViewAsset] = useState<CustomerAsset | null>(null);
  const [editAsset, setEditAsset] = useState<CustomerAsset | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteAsset, setDeleteAsset] = useState<CustomerAsset | null>(null);

  const filterOptions = [
    { id: 'ALL', label: 'All Equipment', count: clientAssets.length },
    { id: 'WARRANTY', label: 'Under Warranty', count: clientAssets.filter((a) => a.isUnderWarranty).length },
    { id: 'EXPIRED', label: 'Expired', count: clientAssets.filter((a) => !a.isUnderWarranty).length },
  ];

  const filteredAssets = clientAssets.filter((asset) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = asset.name.toLowerCase().includes(q) || asset.model.toLowerCase().includes(q) || asset.serialNumber.toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (activeFilter === 'WARRANTY') return asset.isUnderWarranty;
    if (activeFilter === 'EXPIRED') return !asset.isUnderWarranty;
    return true;
  });

  const handleRequestService = (asset: CustomerAsset) => {
    navigate('/client/service-requests', { state: { selectedAssetId: asset.id } });
  };

  return (
    <div className="w-full space-y-6">
      <PageTitleSection
        pageTitle="My Registered CCTV Equipment"
        pageSubtitle="Register, inspect, update, and maintain your enrolled surveillance hardware"
        headerActions={
          <button type="button" onClick={() => { setEditAsset(null); setIsFormOpen(true); }} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 flex items-center gap-1.5 shadow-2xs cursor-pointer">
            <Plus className="w-4 h-4" /> <span>Register Equipment</span>
          </button>
        }
      />
      <ProductSummaryCards assets={clientAssets} />
      <ProductFilterBar searchQuery={searchQuery} onSearchChange={setSearchQuery} selectedFilter={activeFilter} onFilterChange={setActiveFilter} filterOptions={filterOptions} />

      {filteredAssets.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 text-slate-400 text-sm">
          No CCTV equipment registered yet. Click &quot;Register Equipment&quot; to enroll your first device.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredAssets.map((asset) => (
            <ProductCardItem
              key={asset.id}
              asset={asset}
              onViewDetails={setViewAsset}
              onEdit={(a) => { setEditAsset(a); setIsFormOpen(true); }}
              onDelete={setDeleteAsset}
              onRequestService={handleRequestService}
            />
          ))}
        </div>
      )}

      <ProductDetailModal asset={viewAsset} onClose={() => setViewAsset(null)} onEdit={(a) => { setEditAsset(a); setIsFormOpen(true); }} onRequestService={handleRequestService} />
      <AssetFormModal isOpen={isFormOpen} initial={editAsset} fixedClientId={user?.id || 'client'} onClose={() => { setIsFormOpen(false); setEditAsset(null); }} onCreate={addCustomerAsset} onUpdate={updateCustomerAsset} />
      <ConfirmDeleteModal
        isOpen={Boolean(deleteAsset)}
        onClose={() => setDeleteAsset(null)}
        itemName={deleteAsset ? `${deleteAsset.name} (${deleteAsset.serialNumber})` : ''}
        onConfirm={() => { if (deleteAsset) { deleteCustomerAsset(deleteAsset.id); toast.success(`Removed "${deleteAsset.name}"`); } }}
      />
    </div>
  );
};
