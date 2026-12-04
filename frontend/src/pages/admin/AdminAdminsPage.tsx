import React, { useState } from 'react';
import { Plus, Power } from 'lucide-react';
import { toast } from 'sonner';
import { PageTitleSection } from '../../components/common/PageTitleSection';
import { SearchInput } from '../../components/common/SearchInput';
import { ActionIconGroup } from '../../components/common/ActionIconGroup';
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal';
import { DataTablePagination } from '../../components/common/DataTablePagination';
import { useAppDataStore } from '../../store/appDataStore';
import { usePagination } from '../../hooks/usePagination';
import type { AdminUserAccount } from '../../services/portalApi';
import { AdminFormModal } from '../../components/admin/admins/AdminFormModal';
import { ViewAdminModal } from '../../components/admin/admins/ViewAdminModal';

export const AdminAdminsPage: React.FC = () => {
  const { adminUsers, addAdminUser, updateAdminUser, toggleAdminUserStatus, deleteAdminUser } = useAppDataStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<AdminUserAccount | null>(null);
  const [viewTarget, setViewTarget] = useState<AdminUserAccount | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUserAccount | null>(null);

  const filtered = adminUsers.filter((a) => {
    const q = searchQuery.toLowerCase();
    return a.name.toLowerCase().includes(q) || a.username.toLowerCase().includes(q) || a.email.toLowerCase().includes(q);
  });
  const pg = usePagination(filtered, 8);

  return (
    <div className="w-full space-y-6">
      <PageTitleSection
        pageTitle="Staff & Administrator Credentials"
        pageSubtitle="Manage administrative user accounts, dispatch privileges, and staff roles"
        headerActions={
          <button type="button" onClick={() => { setEditTarget(null); setIsFormOpen(true); }} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 flex items-center gap-1.5 shadow-2xs cursor-pointer">
            <Plus className="w-4 h-4" /> <span>Add Staff Account</span>
          </button>
        }
      />
      <div className="w-full sm:w-80">
        <SearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search staff by name, username..." />
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100">
              <tr>
                <th className="py-3 px-5">Staff Member</th><th className="py-3 px-4">Username</th><th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role Assignment</th><th className="py-3 px-4">Status</th><th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {pg.pagedItems.length === 0 ? (
                <tr><td colSpan={6} className="py-10 text-center text-slate-400">No administrator accounts matched your search.</td></tr>
              ) : (
                pg.pagedItems.map((adm) => (
                  <tr key={adm.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-5 font-bold text-slate-900">{adm.name}</td>
                    <td className="py-3 px-4 font-mono font-bold text-blue-600">@{adm.username}</td>
                    <td className="py-3 px-4 text-slate-500">{adm.email}</td>
                    <td className="py-3 px-4"><span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">{adm.role}</span></td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${adm.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>{adm.status}</span>
                    </td>
                    <td className="py-3 px-5 text-right">
                      <ActionIconGroup onView={() => setViewTarget(adm)} onEdit={() => { setEditTarget(adm); setIsFormOpen(true); }} onDelete={() => setDeleteTarget(adm)}>
                        <button type="button" onClick={() => toggleAdminUserStatus(adm.id)} title="Toggle Active Status" className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer">
                          <Power className="w-4 h-4" />
                        </button>
                      </ActionIconGroup>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <DataTablePagination currentPage={pg.currentPage} totalPages={pg.totalPages} totalItems={pg.totalItems} pageSize={pg.pageSize} onPageChange={pg.setPage} />
      </div>
      <AdminFormModal isOpen={isFormOpen} initial={editTarget} onClose={() => { setIsFormOpen(false); setEditTarget(null); }} onCreate={addAdminUser} onUpdate={updateAdminUser} />
      <ViewAdminModal admin={viewTarget} onClose={() => setViewTarget(null)} onEdit={(a) => { setEditTarget(a); setIsFormOpen(true); }} />
      <ConfirmDeleteModal isOpen={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} itemName={deleteTarget ? `${deleteTarget.name} (@${deleteTarget.username})` : ''} onConfirm={() => { if (deleteTarget) { deleteAdminUser(deleteTarget.id); toast.success(`Deleted @${deleteTarget.username}`); } }} />
    </div>
  );
};
