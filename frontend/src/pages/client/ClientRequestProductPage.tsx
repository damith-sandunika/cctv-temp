import React, { useState } from 'react';
import { toast } from 'sonner';
import { useAppDataStore } from '../../store/appDataStore';
import { useAuthStore } from '../../store/authStore';
import type { InventoryProduct } from '../../types/inventory';
import type { ProductRequest, ProductRequestPurpose } from '../../types/productRequest';
import { PageTitleSection } from '../../components/common/PageTitleSection';
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal';
import { ViewRequestModal } from '../../components/common/ViewRequestModal';
import { ProductRequestStepIndicator } from '../../components/client/product-request/ProductRequestStepIndicator';
import { SelectProductsStep, type SelectedCartItem } from '../../components/client/product-request/SelectProductsStep';
import { RequestDetailsStep } from '../../components/client/product-request/RequestDetailsStep';
import { RequestReviewStep } from '../../components/client/product-request/RequestReviewStep';
import { ClientRequestsHistoryTable } from '../../components/client/product-request/ClientRequestsHistoryTable';
import { ClientRequestEditModal } from '../../components/client/product-request/ClientRequestEditModal';

export const ClientRequestProductPage: React.FC = () => {
  const { user } = useAuthStore();
  const { inventory, clients, productRequests, addProductRequest, updateProductRequest, deleteProductRequest } = useAppDataStore();
  const matchedClient = clients.find((c) => c.email === user?.email || c.fullName === user?.fullName) || clients[0];

  const [activeTab, setActiveTab] = useState<'NEW' | 'HISTORY'>('NEW');
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedItems, setSelectedItems] = useState<SelectedCartItem[]>([]);
  const [purposes, setPurposes] = useState<Record<string, ProductRequestPurpose>>({});
  const [requirements, setRequirements] = useState<Record<string, string>>({});
  const [viewReq, setViewReq] = useState<ProductRequest | null>(null);
  const [editReq, setEditReq] = useState<ProductRequest | null>(null);
  const [deleteReq, setDeleteReq] = useState<ProductRequest | null>(null);

  const handleToggleItem = (product: InventoryProduct) => {
    setSelectedItems((prev) => [...prev, { product, quantity: 1 }]);
    setPurposes((prev) => ({ ...prev, [product.id]: 'NEW_INSTALLATION' }));
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setSelectedItems((prev) => prev.map((i) => (i.product.id === productId ? { ...i, quantity: i.quantity + delta } : i)).filter((i) => i.quantity > 0));
  };

  const handleSubmit = () => {
    addProductRequest({
      requesterType: 'CLIENT', requesterId: user?.id || matchedClient?.id || '1',
      requesterName: user?.fullName || matchedClient?.fullName || 'Client User',
      requesterPhone: matchedClient?.phone || 'On-File Contact',
      items: selectedItems.map(({ product, quantity }) => ({
        productId: product.id, productName: product.name, productModel: product.model, category: product.category,
        quantity, purpose: purposes[product.id] || 'NEW_INSTALLATION', specificRequirements: requirements[product.id] || '',
      })),
      status: 'PENDING',
    });
    toast.success('Product request submitted for administrative review!');
    setActiveTab('HISTORY'); setCurrentStep(1); setSelectedItems([]);
  };

  return (
    <div className="w-full space-y-6">
      <PageTitleSection
        pageTitle="Request CCTV Products & Equipment"
        pageSubtitle="Order replacement devices or manage your pending product requests"
        onBack={activeTab === 'NEW' && currentStep > 1 ? () => setCurrentStep(currentStep - 1) : undefined}
        headerActions={
          <div className="flex gap-2">
            <button onClick={() => setActiveTab('NEW')} className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${activeTab === 'NEW' ? 'bg-blue-600 text-white' : 'bg-white border text-slate-700'}`}>New Request</button>
            <button onClick={() => setActiveTab('HISTORY')} className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${activeTab === 'HISTORY' ? 'bg-blue-600 text-white' : 'bg-white border text-slate-700'}`}>History ({productRequests.length})</button>
          </div>
        }
      />
      {activeTab === 'NEW' ? (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-2xs">
          <ProductRequestStepIndicator currentStep={currentStep} />
          {currentStep === 1 && <SelectProductsStep inventory={inventory} selectedItems={selectedItems} onToggleItem={handleToggleItem} onUpdateQuantity={handleUpdateQuantity} onNext={() => setCurrentStep(2)} />}
          {currentStep === 2 && <RequestDetailsStep items={selectedItems} purposes={purposes} requirements={requirements} onPurposeChange={(id, p) => setPurposes((prev) => ({ ...prev, [id]: p }))} onRequirementChange={(id, req) => setRequirements((prev) => ({ ...prev, [id]: req }))} onNext={() => setCurrentStep(3)} />}
          {currentStep === 3 && <RequestReviewStep items={selectedItems} purposes={purposes} requirements={requirements} isSubmitting={false} onSubmit={handleSubmit} />}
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
