/**
 * TypeScript types matching the Chippin database schema.
 * Source: docs/FINAL_SPEC.md lines 258-361
 */

export type UserTier = 'free' | 'pro';

export type BillStatus = 'open' | 'splitting' | 'settled' | 'cancelled';

export type JoinMethod = 'qr' | 'code' | 'link' | 'manual' | 'phone_search';

export type PaymentStatus = 'unpaid' | 'slip_uploaded' | 'confirmed' | 'rejected';

export interface User {
  id: string;
  email: string | null;
  phone_number: string | null;
  display_name: string | null;
  avatar_url: string | null;
  tier: UserTier;
  created_at: string;
  updated_at: string;
}

export interface UserPaymentInfo {
  id: string;
  user_id: string;
  promptpay_number: string | null;
  bank_name: string | null;
  account_number: string | null;
  qr_code_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Bill {
  id: string;
  host_id: string;
  title: string | null;
  total_amount: number;
  currency: string;
  place_name: string | null;
  emoji: string | null;
  invite_code: string | null;
  status: BillStatus;
  deadline_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface BillMember {
  id: string;
  bill_id: string;
  user_id: string | null;
  display_name: string;
  is_host: boolean;
  is_guest: boolean;
  join_method: JoinMethod;
  amount: number | null;
  is_confirmed: boolean;
  payment_status: PaymentStatus;
  payment_slip_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReceiptPhoto {
  id: string;
  bill_id: string;
  photo_url: string;
  file_size_bytes: number;
  expires_at: string;
  created_at: string;
}

export interface ActiveCode {
  code: string;
  bill_id: string;
  expires_at: string;
  created_at: string;
}
