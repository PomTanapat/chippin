-- ═══════════════════════════════════════════
-- Chippin Phase 1 — Database Schema
-- Run in Supabase Dashboard → SQL Editor
-- ═══════════════════════════════════════════

-- ───── 1. Users ─────
-- Linked to auth.users via trigger (see bottom)
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE,
  phone_number TEXT UNIQUE,
  display_name TEXT,
  avatar_url TEXT,
  push_token TEXT,
  tier TEXT DEFAULT 'free' CHECK (tier IN ('free', 'pro')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ───── 2. User Payment Info ─────
CREATE TABLE user_payment_info (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  promptpay_number TEXT,
  bank_name TEXT,
  account_number TEXT,
  qr_code_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ───── 3. Bills ─────
CREATE TABLE bills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id UUID REFERENCES users(id) NOT NULL,
  title TEXT,
  total_amount DECIMAL(12,2),
  currency TEXT DEFAULT 'THB',
  place_name TEXT,
  emoji TEXT DEFAULT '🍜',
  bill_date DATE DEFAULT CURRENT_DATE,
  invite_code VARCHAR(7) UNIQUE,
  split_mode TEXT DEFAULT 'pick_amount',
  deadline_at TIMESTAMPTZ,
  suggested_min DECIMAL(12,2),
  suggested_max DECIMAL(12,2),
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'splitting', 'settled', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ───── 4. Bill Members ─────
CREATE TABLE bill_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id UUID REFERENCES bills(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES users(id),
  display_name TEXT NOT NULL,
  is_host BOOLEAN DEFAULT false,
  is_guest BOOLEAN DEFAULT false,
  join_method TEXT CHECK (join_method IN ('qr', 'code', 'link', 'manual', 'phone_search')),
  amount DECIMAL(12,2),
  is_confirmed BOOLEAN DEFAULT false,
  confirmed_at TIMESTAMPTZ,
  silent_extra DECIMAL(12,2) DEFAULT 0,
  joined_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ───── 5. Receipt Photos ─────
CREATE TABLE receipt_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id UUID REFERENCES bills(id) ON DELETE CASCADE NOT NULL,
  photo_url TEXT NOT NULL,
  file_size_bytes BIGINT,
  sort_order INTEGER DEFAULT 0,
  expires_at TIMESTAMPTZ,
  uploaded_at TIMESTAMPTZ DEFAULT now()
);

-- ───── 6. Active Invite Codes ─────
CREATE TABLE active_codes (
  code VARCHAR(7) PRIMARY KEY,
  bill_id UUID REFERENCES bills(id) ON DELETE CASCADE NOT NULL,
  expires_at TIMESTAMPTZ DEFAULT (now() + INTERVAL '4 hours'),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ───── 7. Bill Payments (per-bill settlement) ─────
CREATE TABLE bill_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id UUID REFERENCES bills(id) ON DELETE CASCADE NOT NULL,
  from_member_id UUID REFERENCES bill_members(id) NOT NULL,
  to_member_id UUID REFERENCES bill_members(id) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  status TEXT DEFAULT 'unpaid' CHECK (status IN ('unpaid', 'slip_uploaded', 'confirmed', 'rejected')),
  slip_photo_url TEXT,
  slip_note TEXT,
  slip_uploaded_at TIMESTAMPTZ,
  confirmed_at TIMESTAMPTZ,
  reject_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════
-- INDEXES
-- ═══════════════════════════════════════════
CREATE INDEX idx_bills_host ON bills(host_id);
CREATE INDEX idx_bills_code ON bills(invite_code);
CREATE INDEX idx_bills_status ON bills(status);
CREATE INDEX idx_bill_members_bill ON bill_members(bill_id);
CREATE INDEX idx_bill_members_user ON bill_members(user_id);
CREATE INDEX idx_active_codes_exp ON active_codes(expires_at);
CREATE INDEX idx_receipt_photos_bill ON receipt_photos(bill_id);
CREATE INDEX idx_receipt_photos_exp ON receipt_photos(expires_at);
CREATE INDEX idx_bill_payments_bill ON bill_payments(bill_id);

-- ═══════════════════════════════════════════
-- AUTO-CREATE USER ON SIGNUP
-- ═══════════════════════════════════════════
-- When someone signs up via Supabase Auth, auto-insert into our users table
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, phone_number)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.phone
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- ═══════════════════════════════════════════
-- AUTO-UPDATE updated_at TIMESTAMPS
-- ═══════════════════════════════════════════
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER bills_updated_at
  BEFORE UPDATE ON bills FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER bill_members_updated_at
  BEFORE UPDATE ON bill_members FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER user_payment_info_updated_at
  BEFORE UPDATE ON user_payment_info FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ═══════════════════════════════════════════
-- ROW LEVEL SECURITY
-- ═══════════════════════════════════════════
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_payment_info ENABLE ROW LEVEL SECURITY;
ALTER TABLE bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE bill_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE receipt_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE active_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE bill_payments ENABLE ROW LEVEL SECURITY;

-- ── Users ──
-- Read own profile
CREATE POLICY "users_read_own" ON users
  FOR SELECT USING (auth.uid() = id);

-- Update own profile
CREATE POLICY "users_update_own" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Search by phone (for adding to bills)
CREATE POLICY "users_search_by_phone" ON users
  FOR SELECT USING (phone_number IS NOT NULL);

-- ── User Payment Info ──
-- Owner only (read, insert, update)
CREATE POLICY "payment_info_owner" ON user_payment_info
  FOR ALL USING (auth.uid() = user_id);

-- Bill members can see host's payment info
CREATE POLICY "payment_info_view_host" ON user_payment_info
  FOR SELECT USING (
    user_id IN (
      SELECT b.host_id FROM bills b
      JOIN bill_members bm ON bm.bill_id = b.id
      WHERE bm.user_id = auth.uid()
    )
  );

-- ── Bills ──
-- Read if you're a member
CREATE POLICY "bills_read_member" ON bills
  FOR SELECT USING (
    id IN (SELECT bill_id FROM bill_members WHERE user_id = auth.uid())
    OR host_id = auth.uid()
  );

-- Host can create
CREATE POLICY "bills_insert_host" ON bills
  FOR INSERT WITH CHECK (auth.uid() = host_id);

-- Host can update
CREATE POLICY "bills_update_host" ON bills
  FOR UPDATE USING (auth.uid() = host_id);

-- ── Bill Members ──
-- Read if you're in the same bill
CREATE POLICY "bill_members_read" ON bill_members
  FOR SELECT USING (
    bill_id IN (SELECT bill_id FROM bill_members WHERE user_id = auth.uid())
  );

-- Anyone authenticated can join a bill (insert)
CREATE POLICY "bill_members_insert" ON bill_members
  FOR INSERT WITH CHECK (auth.uid() = user_id OR is_guest = true);

-- Members can update their own amount
CREATE POLICY "bill_members_update_own" ON bill_members
  FOR UPDATE USING (auth.uid() = user_id);

-- Host can update any member in their bill
CREATE POLICY "bill_members_update_host" ON bill_members
  FOR UPDATE USING (
    bill_id IN (SELECT id FROM bills WHERE host_id = auth.uid())
  );

-- ── Receipt Photos ──
-- Read if member of the bill
CREATE POLICY "receipt_photos_read" ON receipt_photos
  FOR SELECT USING (
    bill_id IN (SELECT bill_id FROM bill_members WHERE user_id = auth.uid())
  );

-- Host can upload
CREATE POLICY "receipt_photos_insert" ON receipt_photos
  FOR INSERT WITH CHECK (
    bill_id IN (SELECT id FROM bills WHERE host_id = auth.uid())
  );

-- ── Active Codes ──
-- Any authenticated user can look up a code (needed for joining)
CREATE POLICY "active_codes_read" ON active_codes
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Host can create codes for their bills
CREATE POLICY "active_codes_insert" ON active_codes
  FOR INSERT WITH CHECK (
    bill_id IN (SELECT id FROM bills WHERE host_id = auth.uid())
  );

-- ── Bill Payments ──
-- Members of the bill can see payments
CREATE POLICY "bill_payments_read" ON bill_payments
  FOR SELECT USING (
    bill_id IN (SELECT bill_id FROM bill_members WHERE user_id = auth.uid())
  );

-- Debtor can create payment
CREATE POLICY "bill_payments_insert" ON bill_payments
  FOR INSERT WITH CHECK (
    from_member_id IN (SELECT id FROM bill_members WHERE user_id = auth.uid())
  );

-- Debtor can update their payment (upload slip)
CREATE POLICY "bill_payments_update_debtor" ON bill_payments
  FOR UPDATE USING (
    from_member_id IN (SELECT id FROM bill_members WHERE user_id = auth.uid())
  );

-- Creditor can update (confirm/reject)
CREATE POLICY "bill_payments_update_creditor" ON bill_payments
  FOR UPDATE USING (
    to_member_id IN (SELECT id FROM bill_members WHERE user_id = auth.uid())
  );

-- ═══════════════════════════════════════════
-- STORAGE BUCKETS
-- ═══════════════════════════════════════════
-- Run these separately in Supabase Dashboard → Storage → New Bucket:
-- 1. "receipts" — Public read, authenticated upload
-- 2. "payment-qr" — Public read, authenticated upload
-- 3. "avatars" — Public read, authenticated upload
