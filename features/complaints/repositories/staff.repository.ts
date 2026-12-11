import { apiClient } from '@/lib/api/client';
import type { StaffMember } from '../types/index';

const BASE_URL = '/complaints';

export const complaintStaffRepository = {
  async listAll(): Promise<StaffMember[]> {
    const { data } = await apiClient.get<{ staff: StaffMember[] }>(`${BASE_URL}/references`);
    return data.staff;
  },
};