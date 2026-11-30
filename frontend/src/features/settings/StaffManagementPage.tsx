import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, Plus, Search, Power, Mail, FileBadge, Shield, Pencil, AlertTriangle } from 'lucide-react';
import { labApi } from '@/api/labService';
import { useAuthStore } from '@/store/authStore';
import { Button, Input, Badge, Card, LoadingSpinner, toast, confirmDialog, Pagination } from '@/components/ui';
import { AddStaffModal } from './AddStaffModal';
import { EditStaffModal } from './EditStaffModal';
import { StaffPermissionsModal } from './StaffPermissionsModal';
import { UserResponse } from '@/types';


export const StaffManagementPage: React.FC = () => {
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((state) => state.user);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedStaffForEdit, setSelectedStaffForEdit] = useState<UserResponse | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedStaffForPerms, setSelectedStaffForPerms] = useState<UserResponse | null>(null);
  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);

  const { data: staffData, isLoading } = useQuery({
    queryKey: ['labStaffList', page, limit],
    queryFn: () => labApi.listStaffPaginated({ page, limit }),
  });
  const staff = staffData?.items || [];
  const meta = staffData?.meta;

  const { data: sub } = useQuery({
    queryKey: ['labSubscription'],
    queryFn: () => labApi.getSubscription(),
  });

  const maxUsers = sub?.max_users || 4;
  const totalStaffCount = meta?.total ?? staff.length;
  const isLimitReached = totalStaffCount >= maxUsers;

  const toggleStatusMutation = useMutation({
    mutationFn: ({ userId, isActive }: { userId: string; isActive: boolean; fullName: string }) =>
      labApi.updateStaffStatus(userId, isActive),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['labStaffList'] });
      const action = variables.isActive ? 'activated' : 'deactivated';
      toast.success(`Staff member '${variables.fullName}' has been ${action} successfully.`);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to update staff status.');
    },
  });

  const handleToggleStatus = async (targetUser: UserResponse) => {
    const willDeactivate = targetUser.is_active;
    if (willDeactivate) {
      const confirmed = await confirmDialog({
        title: 'Deactivate Staff Access?',
        message: `Are you sure you want to deactivate ${targetUser.first_name} ${targetUser.last_name}? They will be immediately blocked from logging in until reactivated.`,
        confirmText: 'Yes, Deactivate',
        cancelText: 'Cancel',
        variant: 'danger',
      });
      if (!confirmed) return;
    }
    toggleStatusMutation.mutate({
      userId: targetUser.id,
      isActive: !targetUser.is_active,
      fullName: `${targetUser.first_name} ${targetUser.last_name}`,
    });
  };

  const filteredStaff = staff.filter((u) => {
    const term = searchTerm.toLowerCase();
    const fullName = `${u.first_name} ${u.last_name}`.toLowerCase();
    return (
      fullName.includes(term) ||
      u.email.toLowerCase().includes(term) ||
      u.role.toLowerCase().includes(term)
    );
  });

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'LAB_ADMIN':
        return 'brand';
      case 'PATHOLOGIST':
      case 'RADIOLOGIST':
        return 'teal';
      default:
        return 'slate';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <Users className="w-7 h-7 text-brand-600" />
            Staff & Clinical Team Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage workstation access, roles, and digital signatory credentials for your team.
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => setIsAddModalOpen(true)}
        >
          Provision New Staff
        </Button>
      </div>

      {/* Staff Limit Alert Banner */}
      {isLimitReached && (
        <div className="p-4 bg-amber-50 border border-amber-300 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-amber-950 uppercase tracking-wider">
                Staff User Quota Reached ({totalStaffCount} / {maxUsers} Seats)
              </h4>
              <p className="text-xs text-amber-800 mt-0.5">
                Your laboratory plan allows a maximum of <strong>{maxUsers} users</strong>. If you need to add more team members, please contact support to increase your user limit.
              </p>
            </div>
          </div>
          <a
            href="mailto:support@trustmylab.in?subject=Request%20to%20Increase%20Staff%20Limit"
            className="shrink-0 px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors"
          >
            Contact Support
          </a>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200">
        <div className="w-full sm:w-80">
          <Input
            placeholder="Search staff by name, email, or role..."
            leftIcon={<Search className="w-4 h-4" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold text-slate-500">
          <span>
            Staff Quota: <strong className={isLimitReached ? 'text-amber-700 font-extrabold' : 'text-slate-800'}>{totalStaffCount} / {maxUsers}</strong>
          </span>
          <span className="text-slate-300">|</span>
          <span>
            Showing: <strong className="text-slate-800">{filteredStaff.length}</strong>
          </span>
        </div>
      </div>

      {/* Staff Table */}
      <Card>
        {isLoading ? (
          <LoadingSpinner size="lg" label="Loading staff roster..." />
        ) : filteredStaff.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-bold text-slate-700 text-base">No staff members found</h3>
            <p className="text-slate-400 text-sm mt-1">
              Add pathologists, technicians, or receptionists to your laboratory.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold text-xs uppercase tracking-wider">
                  <th className="py-3.5 px-6">Staff Member</th>
                  <th className="py-3.5 px-6">Work Role</th>
                  <th className="py-3.5 px-6">Module Permissions</th>
                  <th className="py-3.5 px-6">Medical License</th>
                  <th className="py-3.5 px-6">Contact Phone</th>
                  <th className="py-3.5 px-6">Account Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStaff.map((u) => {
                  const isCurrent = u.id === currentUser?.id;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-6">
                        <div>
                          <p className="font-bold text-slate-900 flex items-center gap-1.5">
                            {u.first_name} {u.last_name}
                            {isCurrent && (
                              <span className="text-[10px] font-bold text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded">
                                (You)
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                            <Mail className="w-3 h-3 text-slate-400" /> {u.email}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <Badge variant={getRoleBadgeVariant(u.role)}>{u.role}</Badge>
                      </td>
                      <td className="py-4 px-6">
                        {u.role === 'LAB_ADMIN' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 bg-brand-50 px-2 py-0.5 rounded">
                            <Shield className="w-3 h-3" /> Full Administrator
                          </span>
                        ) : u.permissions && Array.isArray(u.permissions) ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                            <Shield className="w-3 h-3 text-brand-600" />
                            {u.permissions.length} modules
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-200/60">
                            Role Default
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-slate-600">
                        {u.medical_license_number ? (
                          <span className="flex items-center gap-1 font-mono text-xs">
                            <FileBadge className="w-3.5 h-3.5 text-teal-600" />
                            {u.medical_license_number}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-xs">N/A</span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-slate-600 text-xs">{u.phone || 'N/A'}</td>
                      <td className="py-4 px-6">
                        <Badge variant={u.is_active ? 'normal' : 'critical'} dot>
                          {u.is_active ? 'Active' : 'Deactivated'}
                        </Badge>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setSelectedStaffForEdit(u);
                              setIsEditModalOpen(true);
                            }}
                            leftIcon={<Pencil className="w-3.5 h-3.5 text-slate-600" />}
                            className="text-xs py-1 px-2.5 h-8 font-medium"
                            title="Edit Staff Member Profile & Credentials"
                          >
                            Edit
                          </Button>

                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setSelectedStaffForPerms(u);
                              setIsPermissionsModalOpen(true);
                            }}
                            leftIcon={<Shield className="w-3.5 h-3.5 text-brand-600" />}
                            className="text-xs py-1 px-2.5 h-8 font-medium"
                            title="Configure Module Access Permissions"
                          >
                            Permissions
                          </Button>

                          {!isCurrent ? (
                            <button
                              onClick={() => handleToggleStatus(u)}
                              className={`p-1.5 rounded-lg transition-colors ${
                                u.is_active
                                  ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                                  : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'
                              }`}
                              title={u.is_active ? 'Deactivate Access' : 'Activate Access'}
                            >
                              <Power className="w-4 h-4" />
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400 italic px-1">Protected</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Pagination Controls */}
      {meta && meta.total > 0 && (
        <Pagination
          page={page}
          limit={limit}
          total={meta.total}
          totalPages={meta.total_pages}
          onPageChange={setPage}
          onLimitChange={setLimit}
        />
      )}

      <AddStaffModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['labStaffList'] })}
      />

      <EditStaffModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedStaffForEdit(null);
        }}
        staffUser={selectedStaffForEdit}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['labStaffList'] })}
      />

      <StaffPermissionsModal
        isOpen={isPermissionsModalOpen}
        onClose={() => {
          setIsPermissionsModalOpen(false);
          setSelectedStaffForPerms(null);
        }}
        staffUser={selectedStaffForPerms}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['labStaffList'] })}
      />
    </div>
  );
};
