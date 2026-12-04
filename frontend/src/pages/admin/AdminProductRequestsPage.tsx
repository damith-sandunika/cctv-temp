import React, { useState } from 'react';
import { toast } from 'sonner';
import { useAppDataStore } from '../../store/appDataStore';
import type { ProductRequest } from '../../types/productRequest';
import { PageTitleSection } from '../../components/common/PageTitleSection';
import { SearchInput } from '../../components/common/SearchInput';
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal';
import { ViewRequestModal } from '../../components/common/ViewRequestModal';
import { AdminProductRequestsTable } from '../../components/admin/requests/AdminProductRequestsTable';
import { ReviewRequestModal } from '../../components/admin/requests/ReviewRequestModal';

export const AdminProductRequestsPage: React.FC = () => {
  const { productRequests, updateProductRequest, deleteProductRequest } = useAppDataStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [viewTarget, setViewTarget] = useState<ProductRequest | null>(null);
  const [editTarget, setEditTarget] = useState<ProductRequest | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProductRequest | null>(null);

  const filtered = productRequests.filter(
    (r) =>
      r.requestNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.requesterName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full space-y-6">
      <PageTitleSection
        pageTitle="Product & Replacement Requests"
        pageSubtitle="Inspect, approve, edit, or manage hardware requests submitted by clients and technicians"
      />
      <div className="w-full sm:w-80">
        <SearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search requests..." />
      </div>
      <AdminProductRequestsTable requests={filtered} onView={setViewTarget} onEdit={setEditTarget} onDelete={setDeleteTarget} />
      <ViewRequestModal request={viewTarget} onClose={() => setViewTarget(null)} onEdit={setEditTarget} />
      <ReviewRequestModal request={editTarget} onClose={() => setEditTarget(null)} onSave={updateProductRequest} />
      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        itemName={deleteTarget ? `${deleteTarget.requestNumber} (${deleteTarget.requesterName})` : ''}
        onConfirm={() => { if (deleteTarget) { deleteProductRequest(deleteTarget.id); toast.success(`Deleted ${deleteTarget.requestNumber}`); } }}
      />
    </div>
  );
};
