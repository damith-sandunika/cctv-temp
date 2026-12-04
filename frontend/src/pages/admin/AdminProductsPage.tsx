import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useAppDataStore } from '../../store/appDataStore';
import type { InventoryProduct } from '../../types/inventory';
import { PageTitleSection } from '../../components/common/PageTitleSection';
import { SearchInput } from '../../components/common/SearchInput';
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal';
import { InventoryStatsCards } from '../../components/admin/inventory/InventoryStatsCards';
import { InventoryProductTable } from '../../components/admin/inventory/InventoryProductTable';
import { ProductFormModal } from '../../components/admin/inventory/ProductFormModal';
import { ViewProductModal } from '../../components/admin/inventory/ViewProductModal';
import { StockAdjustModal } from '../../components/admin/inventory/StockAdjustModal';

export const AdminProductsPage: React.FC = () => {
  const { inventory, addProduct, updateProduct, updateStock, deleteProduct } = useAppDataStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<InventoryProduct | null>(null);
  const [viewItem, setViewItem] = useState<InventoryProduct | null>(null);
  const [adjustItem, setAdjustItem] = useState<InventoryProduct | null>(null);
  const [deleteItem, setDeleteItem] = useState<InventoryProduct | null>(null);

  const filtered = inventory.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full space-y-6">
      <PageTitleSection
        pageTitle="Inventory & Stock Management"
        pageSubtitle="Monitor real-time warehouse levels, log stock movements, and manage CCTV catalogue"
        headerActions={
          <button
            type="button"
            onClick={() => { setEditItem(null); setIsFormOpen(true); }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        }
      />

      <InventoryStatsCards inventory={inventory} />
      <div className="w-full sm:w-80">
        <SearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search inventory products..." />
      </div>

      <InventoryProductTable
        products={filtered}
        onView={setViewItem}
        onEdit={(p) => { setEditItem(p); setIsFormOpen(true); }}
        onDelete={setDeleteItem}
        onAdjustStock={setAdjustItem}
      />

      <ProductFormModal
        isOpen={isFormOpen}
        initial={editItem}
        onClose={() => { setIsFormOpen(false); setEditItem(null); }}
        onSave={(data, id) => (id ? updateProduct(id, data) : addProduct(data))}
      />
      <ViewProductModal product={viewItem} onClose={() => setViewItem(null)} onEdit={(p) => { setEditItem(p); setIsFormOpen(true); }} />
      <StockAdjustModal product={adjustItem} onClose={() => setAdjustItem(null)} onUpdateStock={updateStock} />
      <ConfirmDeleteModal
        isOpen={Boolean(deleteItem)}
        onClose={() => setDeleteItem(null)}
        itemName={deleteItem ? `${deleteItem.name} (${deleteItem.sku})` : ''}
        onConfirm={() => {
          if (!deleteItem) return;
          deleteProduct(deleteItem.id);
          toast.success(`Removed "${deleteItem.name}" from inventory`);
        }}
      />
    </div>
  );
};
