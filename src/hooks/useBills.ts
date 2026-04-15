import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAuthStore } from '../stores/authStore';
import type { Bill, BillMember } from '../types/database';

/** Bill with nested members and photos from the API. */
export interface BillWithDetails extends Bill {
  members: BillMember[];
  photos: { id: string; photo_url: string; sort_order: number }[];
}

/** Lighter response for bill list. */
export interface BillListItem {
  id: string;
  host_id: string;
  title: string | null;
  total_amount: number | null;
  currency: string;
  place_name: string | null;
  emoji: string;
  status: string;
  created_at: string;
  member_count: number;
}

export function useBills() {
  const token = useAuthStore((s) => s.token);

  return useQuery({
    queryKey: ['bills', token],
    enabled: !!token,
    queryFn: () => api.get<BillListItem[]>('/bills'),
  });
}

export function useActiveBills() {
  const query = useBills();
  const activeBills = query.data?.filter(
    (b) => b.status === 'open' || b.status === 'splitting'
  );
  return { ...query, data: activeBills };
}

export function useBillDetail(billId: string) {
  const token = useAuthStore((s) => s.token);

  return useQuery({
    queryKey: ['bill', billId],
    enabled: !!token && !!billId,
    queryFn: () => api.get<BillWithDetails>(`/bills/${billId}`),
  });
}
