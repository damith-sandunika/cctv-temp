import React, { useState } from 'react';
import { toast } from 'sonner';
import { useAppDataStore } from '../../store/appDataStore';
import { useAuthStore } from '../../store/authStore';
import type { InventoryProduct } from '../../types/inventory';
import type { ProductRequest } from '../../types/productRequest';
import { PageTitleSection } from '../../components/common/PageTitleSection';
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal';
import { ViewRequestModal } from '../../components/common/ViewRequestModal';
import { SelectProductsStep, type SelectedCartItem } from '../../components/client/product-request/SelectProductsStep';
import { ClientRequestsHistoryTable } from '../../components/client/product-request/ClientRequestsHistoryTable';
import { ClientRequestEditModal } from '../../components/client/product-request/ClientRequestEditModal';

export const TechRequestProductPage: React.FC = () => {
  const { user } = useAuthStore();
  const { inventory, tickets, technicians, productRequests, addProductRequest, updateProductRequest, deleteProductRequest } = useAppDataStore();
  const matchedTech = technicians.find((t) => t.email === user?.email || t.fullName === user?.fullName);
  const [activeTab, setActiveTab] = useState<'NEW' | 'HISTORY'>('NEW');
  const [selectedItems, setSelectedItems] = useState<SelectedCartItem[]>([]);
  const [ticketRef, setTicketRef] = useState(tickets[0]?.ticketNumber || '');
  const [viewReq, setViewReq] = useState<ProductRequest | null>(null);
  const [editReq, setEditReq] = useState<ProductRequest | null>(null);
  const [deleteReq, setDeleteReq] = useState<ProductRequest | null>(null);

  const handleToggle = (prod: InventoryProduct) => setSelectedItems((prev) => [...prev, { product: prod, quantity: 1 }]);
  const handleQuantity = (id: string, delta: number) =>
    setSelectedItems((prev) => prev.map((i) => (i.product.id === id ? { ...i, quantity: i.quantity + delta } : i)).filter((i) => i.quantity > 0));

  const handleSubmit = () => {
    if (selectedItems.length === 0) return;
    addProductRequest({
      requesterType: 'TECHNICIAN', requesterId: user?.id || matchedTech?.id || '1',
      requesterName: user?.fullName || matchedTech?.fullName || 'Technician',
      requesterPhone: matchedTech?.phone || 'On-File Contact', relatedTicketNumber: ticketRef,
      items: selectedItems.map(({ product, quantity }) => ({
        productId: product.id, productName: product.name, productModel: product.model, category: product.category,
        quantity, purpose: 'REPLACEMENT', specificRequirements: ticketRef ? `Required on field for ${ticketRef}` : 'Toolbag restock',
      })),
      status: 'PENDING',
    });
    toast.success('Technician spare parts requisition dispatched to store manager!');
    setSelectedItems([]); setActiveTab('HISTORY');
  };

  return (
    <div className="w-full space-y-6">
      <PageTitleSection
        pageTitle="Field Spare Parts Requisition"
        pageSubtitle="Request replacement CCTV hardware or track your warehouse requisitions"
        headerActions={
          <div className="flex gap-2">
            <button onClick={() => setActiveTab('NEW')} className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${activeTab === 'NEW' ? 'bg-blue-600 text-white' : 'bg-white border text-slate-700'}`}>New Requisition</button>
            <button onClick={() => setActiveTab('HISTORY')} className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${activeTab === 'HISTORY' ? 'bg-blue-600 text-white' : 'bg-white border text-slate-700'}`}>My Requests ({productRequests.length})</button>
          </div>
        }
      />
      {activeTab === 'NEW' ? (
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-2xs space-y-5">
          <div>
            <label className="text-xs font-bold text-slate-600 uppercase mb-1.5 block">Associated Job / Ticket Reference</label>
            <select value={ticketRef} onChange={(e) => setTicketRef(e.target.value)} className="w-full sm:w-96 px-3.5 py-2 border rounded-xl text-xs font-semibold bg-white">
              <option value="">General Toolbag Restock</option>
              {tickets.map((t) => <option key={t.id} value={t.ticketNumber}>{t.ticketNumber} — {t.subject}</option>)}
            </select>
          </div>
          <SelectProductsStep inventory={inventory} selectedItems={selectedItems} onToggleItem={handleToggle} onUpdateQuantity={handleQuantity} onNext={handleSubmit} />
        </div>
      ) : (
        <ClientRequestsHistoryTable requests={productRequests} onNewRequest={() => setActiveTab('NEW')} onView={setViewReq} onEdit={setEditReq} onDelete={setDeleteReq} />
      )}
      <ViewRequestModal request={viewReq} onClose={() => setViewReq(null)} onEdit={viewReq?.status === 'PENDING' ? setEditReq : undefined} />
      <ClientRequestEditModal request={editReq} onClose={() => setEditReq(null)} onSave={updateProductRequest} />
      <ConfirmDeleteModal
        isOpen={Boolean(deleteReq)}
        onClose={() => setDeleteReq(null)}
        itemName={deleteReq ? `${deleteReq.requestNumber}` : ''}
        onConfirm={() => { if (deleteReq) { deleteProductRequest(deleteReq.id); toast.success(`Cancelled ${deleteReq.requestNumber}`); } }}
      />
    </div>
  );
};
