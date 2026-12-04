import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { useAppDataStore } from '../../store/appDataStore';
import { useAuthStore } from '../../store/authStore';
import type { ServiceTicket, ServiceType, TicketPriority } from '../../types/ticket';
import type { CustomerAsset } from '../../types/client';
import { PageTitleSection } from '../../components/common/PageTitleSection';
import { ViewTicketModal } from '../../components/common/ViewTicketModal';
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal';
import { ServiceStepIndicator } from '../../components/client/service-request/ServiceStepIndicator';
import { Step1ProductSelect } from '../../components/client/service-request/Step1ProductSelect';
import { Step2IssueDetails } from '../../components/client/service-request/Step2IssueDetails';
import { Step3SupportingInfo } from '../../components/client/service-request/Step3SupportingInfo';
import { Step4ReviewSubmit } from '../../components/client/service-request/Step4ReviewSubmit';
import { ClientTicketsList } from '../../components/client/service-request/ClientTicketsList';
import { ClientTicketEditModal } from '../../components/client/service-request/ClientTicketEditModal';

const GENERAL_ASSET: CustomerAsset = {
  id: 'GENERAL', clientId: '', name: 'General CCTV Site Issue', model: 'Site Inspection',
  brand: 'Lumina Security', serialNumber: 'N/A', category: 'General', installationDate: '-',
  warrantyExpiryDate: '-', isUnderWarranty: true, location: 'Client Premises', status: 'ACTIVE',
};

export const ClientServiceRequestsPage: React.FC = () => {
  const location = useLocation();
  const { user } = useAuthStore();
  const { clientAssets, clients, tickets, addTicket, updateTicket, deleteTicket } = useAppDataStore();
  const navState = location.state as { selectedAssetId?: string } | null;
  const matchedClient = clients.find((c) => c.userId === user?.id || c.email === user?.email);

  const [activeTab, setActiveTab] = useState<'NEW' | 'HISTORY'>('NEW');
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedAssetId, setSelectedAssetId] = useState(navState?.selectedAssetId || clientAssets[0]?.id || 'GENERAL');
  const [serviceType, setServiceType] = useState<ServiceType>('REPAIR_FIX');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('MEDIUM');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().substring(0, 10));
  const [errorMessage, setErrorMessage] = useState('');
  const [notes, setNotes] = useState('');
  const [viewTicket, setViewTicket] = useState<ServiceTicket | null>(null);
  const [editTicket, setEditTicket] = useState<ServiceTicket | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ServiceTicket | null>(null);

  const selectedAsset = clientAssets.find((a) => a.id === selectedAssetId) || GENERAL_ASSET;

  const handleSubmit = () => {
    const created = addTicket({
      subject: title, description, serviceType, priority, status: 'OPEN',
      clientId: user?.id || 'client', clientName: user?.fullName || user?.username || 'Client',
      clientPhone: matchedClient?.phone || user?.email || 'N/A',
      clientAddress: matchedClient?.address || 'Registered Premises',
      productId: selectedAsset.id, productName: selectedAsset.name, productModel: selectedAsset.model,
    });
    toast.success(`Ticket ${created.ticketNumber} submitted successfully!`);
    setActiveTab('HISTORY'); setCurrentStep(1); setTitle(''); setDescription('');
  };

  return (
    <div className="w-full space-y-6">
      <PageTitleSection
        pageTitle="Customer Service Requests"
        pageSubtitle="Submit support tickets for CCTV faults or manage open service requests"
        onBack={activeTab === 'NEW' && currentStep > 1 ? () => setCurrentStep(currentStep - 1) : undefined}
        headerActions={
          <div className="flex gap-2">
            <button onClick={() => setActiveTab('NEW')} className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${activeTab === 'NEW' ? 'bg-blue-600 text-white' : 'bg-white border text-slate-700'}`}>New Request</button>
            <button onClick={() => setActiveTab('HISTORY')} className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${activeTab === 'HISTORY' ? 'bg-blue-600 text-white' : 'bg-white border text-slate-700'}`}>History ({tickets.length})</button>
          </div>
        }
      />
      {activeTab === 'NEW' ? (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-2xs">
          <ServiceStepIndicator currentStep={currentStep} />
          {currentStep === 1 && <Step1ProductSelect assets={clientAssets} selectedId={selectedAssetId} onSelect={setSelectedAssetId} onNext={() => setCurrentStep(2)} />}
          {currentStep === 2 && <Step2IssueDetails serviceType={serviceType} onServiceTypeChange={setServiceType} title={title} onTitleChange={setTitle} description={description} onDescriptionChange={setDescription} priority={priority} onPriorityChange={setPriority} onNext={() => setCurrentStep(3)} />}
          {currentStep === 3 && <Step3SupportingInfo startDate={startDate} onStartDateChange={setStartDate} errorMessage={errorMessage} onErrorMessageChange={setErrorMessage} notes={notes} onNotesChange={setNotes} onNext={() => setCurrentStep(4)} />}
          {currentStep === 4 && <Step4ReviewSubmit asset={selectedAsset} serviceType={serviceType} title={title} description={description} priority={priority} startDate={startDate} errorMessage={errorMessage} notes={notes} isSubmitting={false} onSubmit={handleSubmit} />}
        </div>
      ) : (
        <ClientTicketsList tickets={tickets} onNewRequest={() => setActiveTab('NEW')} onViewTicket={setViewTicket} onEditTicket={setEditTicket} onDeleteTicket={setDeleteTarget} />
      )}
      <ViewTicketModal ticket={viewTicket} onClose={() => setViewTicket(null)} onEdit={viewTicket?.status === 'OPEN' ? setEditTicket : undefined} />
      <ClientTicketEditModal ticket={editTicket} onClose={() => setEditTicket(null)} onSave={updateTicket} />
      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        itemName={deleteTarget ? `${deleteTarget.ticketNumber} (${deleteTarget.subject})` : ''}
        onConfirm={() => { if (deleteTarget) { deleteTicket(deleteTarget.id); toast.success(`Cancelled ${deleteTarget.ticketNumber}`); } }}
      />
    </div>
  );
};
