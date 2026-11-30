import { apiClient } from './client';
import {
  APIResponse,
  PaginatedResponse,
  Laboratory,
  LaboratoryUpdatePayload,
  LaboratorySettings,
  LaboratorySettingsUpdatePayload,
  LaboratorySubscription,
  UserResponse,
  UserCreatePayload,
  UserUpdatePayload,
  PermissionModulesResponse,
} from '@/types';

export interface StaffListParams {
  page?: number;
  limit?: number;
  all?: boolean;
}

export const labApi = {
  getProfile: async (): Promise<Laboratory> => {
    const res = await apiClient.get<APIResponse<Laboratory>>('/lab/profile');
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || 'Failed to fetch laboratory profile');
    }
    return res.data.data;
  },

  updateProfile: async (payload: LaboratoryUpdatePayload): Promise<Laboratory> => {
    const res = await apiClient.put<APIResponse<Laboratory>>('/lab/profile', payload);
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || 'Failed to update laboratory profile');
    }
    return res.data.data;
  },

  uploadLogo: async (file: File): Promise<Laboratory> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await apiClient.post<APIResponse<Laboratory>>(
      '/lab/logo',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || 'Failed to upload laboratory logo');
    }
    return res.data.data;
  },

  deleteLogo: async (): Promise<Laboratory> => {
    const res = await apiClient.delete<APIResponse<Laboratory>>('/lab/logo');
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || 'Failed to delete laboratory logo');
    }
    return res.data.data;
  },

  getSettings: async (labId?: string): Promise<LaboratorySettings> => {
    const url = labId ? `/lab/settings?lab_id=${labId}` : '/lab/settings';
    const res = await apiClient.get<APIResponse<LaboratorySettings>>(url);
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || 'Failed to fetch laboratory settings');
    }
    return res.data.data;
  },

  getSubscription: async (labId?: string): Promise<LaboratorySubscription> => {
    const url = labId ? `/lab/subscription?lab_id=${labId}` : '/lab/subscription';
    const res = await apiClient.get<APIResponse<LaboratorySubscription>>(url);
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || 'Failed to fetch subscription status');
    }
    return res.data.data;
  },

  updateSettings: async (payload: LaboratorySettingsUpdatePayload, labId?: string): Promise<LaboratorySettings> => {
    const url = labId ? `/lab/settings?lab_id=${labId}` : '/lab/settings';
    const res = await apiClient.put<APIResponse<LaboratorySettings>>(url, payload);
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || 'Failed to update laboratory settings');
    }
    return res.data.data;
  },

  listStaffPaginated: async (params?: StaffListParams): Promise<PaginatedResponse<UserResponse>> => {
    const res = await apiClient.get<APIResponse<UserResponse[]>>('/lab/users', { params });
    const items = res.data.data || [];
    const meta = res.data.meta || {
      page: params?.page || 1,
      limit: params?.limit || items.length || 20,
      total: items.length,
      total_pages: 1,
    };
    return { items, meta };
  },

  listStaff: async (): Promise<UserResponse[]> => {
    const res = await apiClient.get<APIResponse<UserResponse[]>>('/lab/users', { params: { all: true } });
    return res.data.data || [];
  },

  createStaff: async (payload: UserCreatePayload): Promise<UserResponse> => {
    const res = await apiClient.post<APIResponse<UserResponse>>('/lab/users', payload);
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || 'Failed to provision staff member');
    }
    return res.data.data;
  },

  getStaffMember: async (userId: string): Promise<UserResponse> => {
    const res = await apiClient.get<APIResponse<UserResponse>>(`/lab/users/${userId}`);
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || 'Failed to fetch staff member');
    }
    return res.data.data;
  },

  updateStaffMember: async (
    userId: string,
    payload: UserUpdatePayload
  ): Promise<UserResponse> => {
    const res = await apiClient.put<APIResponse<UserResponse>>(`/lab/users/${userId}`, payload);
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || 'Failed to update staff member');
    }
    return res.data.data;
  },

  updateStaffStatus: async (userId: string, isActive: boolean): Promise<UserResponse> => {
    const res = await apiClient.patch<APIResponse<UserResponse>>(`/lab/users/${userId}/status`, {
      is_active: isActive,
    });
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || 'Failed to update staff status');
    }
    return res.data.data;
  },

  uploadSignature: async (file: File): Promise<LaboratorySettings> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await apiClient.post<APIResponse<LaboratorySettings>>(
      '/lab/signature',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || 'Failed to upload laboratory signatory signature');
    }
    return res.data.data;
  },

  deleteSignature: async (): Promise<LaboratorySettings> => {
    const res = await apiClient.delete<APIResponse<LaboratorySettings>>('/lab/signature');
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || 'Failed to remove signatory signature');
    }
    return res.data.data;
  },

  uploadLetterhead: async (file: File, labId?: string): Promise<LaboratorySettings> => {
    const formData = new FormData();
    formData.append('file', file);
    const query = labId ? `?lab_id=${encodeURIComponent(labId)}` : '';
    const res = await apiClient.post<APIResponse<LaboratorySettings>>(
      `/lab/letterhead${query}`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || 'Failed to upload laboratory letterhead');
    }
    return res.data.data;
  },

  deleteLetterhead: async (labId?: string): Promise<LaboratorySettings> => {
    const query = labId ? `?lab_id=${encodeURIComponent(labId)}` : '';
    const res = await apiClient.delete<APIResponse<LaboratorySettings>>(`/lab/letterhead${query}`);
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || 'Failed to remove letterhead');
    }
    return res.data.data;
  },

  getPermissionModules: async (): Promise<PermissionModulesResponse> => {
    const res = await apiClient.get<APIResponse<PermissionModulesResponse>>('/lab/permissions/modules');
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || 'Failed to fetch permission modules');
    }
    return res.data.data;
  },

  updateStaffPermissions: async (
    userId: string,
    permissions: string[]
  ): Promise<UserResponse> => {
    const res = await apiClient.put<APIResponse<UserResponse>>(
      `/lab/users/${userId}/permissions`,
      { permissions }
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || 'Failed to update staff permissions');
    }
    return res.data.data;
  },
};

