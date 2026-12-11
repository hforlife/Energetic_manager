import { apiClient } from '@/lib/api/client';
import type { StaffMember } from '../types/staff.types';
import type { ApiCollectionResponse } from '@/lib/api/api.types';

const BASE_URL = '/users';

export const missionStaffRepository = {
  async listAll(): Promise<StaffMember[]> {
    const { data } = await apiClient.get<ApiCollectionResponse<StaffMember>>(BASE_URL);
    return data.data;
  },

  async list(): Promise<ApiCollectionResponse<StaffMember>> {
    const { data } = await apiClient.get<ApiCollectionResponse<StaffMember>>(BASE_URL);
    return data;
  },
};
