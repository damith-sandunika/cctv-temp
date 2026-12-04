import React from 'react';
import { Phone, Mail, MapPin, Building2, Camera } from 'lucide-react';
import type { ClientProfile, CustomerAsset } from '../../../types/client';
import { PopupModal } from '../../common/PopupModal';
import { StatusBadge } from '../../common/StatusBadge';
import { ActionIconGroup } from '../../common/ActionIconGroup';

interface ViewClientModalProps {
  client: ClientProfile | null;
  assets: CustomerAsset[];
  onClose: () => void;
  onEditClient: (client: ClientProfile) => void;
  onEditAsset: (asset: CustomerAsset) => void;
  onDeleteAsset: (asset: CustomerAsset) => void;
}

export const ViewClientModal: React.FC<ViewClientModalProps> = ({
  client, assets, onClose, onEditClient, onEditAsset, onDeleteAsset,
}) => {
  if (!client) return null;

  const clientAssets = assets.filter((a) => a.clientId === client.userId || a.clientId === client.id);

  return (
    <PopupModal
      isOpen={Boolean(client)}
      onClose={onClose}
      title={client.fullName}
      subtitle={`${client.clientCode} • Registered ${client.registeredDate}`}
      size="lg"
      footer={
        <>
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/70">Close</button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEditClient(client);
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
          >
            Edit Client
          </button>
        </>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100">
          <div className="flex items-center gap-2.5">
            <Building2 className="w-5 h-5 text-blue-600" />
            <div>
              <p className="font-bold text-slate-900">{client.companyName || 'Residential Account'}</p>
              <p className="text-[11px] text-slate-500">{client.clientType} CLIENT</p>
            </div>
          </div>
          <StatusBadge status={client.status} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <p className="p-2.5 rounded-xl border border-slate-200/80 flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-slate-400" /> {client.phone}</p>
          <p className="p-2.5 rounded-xl border border-slate-200/80 flex items-center gap-2 truncate"><Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {client.email}</p>
          <p className="p-2.5 rounded-xl border border-slate-200/80 flex items-center gap-2 truncate"><MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {client.address || 'N/A'}</p>
        </div>
        <div>
          <h4 className="font-bold text-slate-600 uppercase text-[11px] mb-2 flex items-center gap-1.5">
            <Camera className="w-3.5 h-3.5 text-blue-600" /> Enrolled CCTV Equipment ({clientAssets.length})
          </h4>
          {clientAssets.length === 0 ? (
            <p className="p-4 text-center rounded-xl bg-slate-50 text-slate-400">No CCTV devices registered under this client.</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {clientAssets.map((a) => (
                <div key={a.id} className="p-2.5 rounded-xl border border-slate-200/80 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-800">{a.name} <span className="font-mono text-[10px] text-slate-400">({a.serialNumber})</span></p>
                    <p className="text-[11px] text-slate-500">{a.brand} {a.model} • {a.location} • Warranty: {a.warrantyExpiryDate}</p>
                  </div>
                  <ActionIconGroup onEdit={() => { onClose(); onEditAsset(a); }} onDelete={() => { onClose(); onDeleteAsset(a); }} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PopupModal>
  );
};
