-- ============================================================================
-- VERDICT PLATFORM - CLEAN DATABASE SCHEMA (Expert-Only)
-- ============================================================================
--
-- This is the CLEAN SCHEMA for the Expert Verdict platform.
-- Removes all community voting, split tests, comparisons, and redundant tables.
--
-- USAGE:
--   - For NEW deployments: Run this entire script on a fresh Supabase project
--   - This is a BREAKING CHANGE from the previous schema
--
-- Date: March 2026
-- Version: 2.0 (Expert Model)
--
-- TABLES: ~35 (down from 60+)
-- ============================================================================

-- ============================================================================
-- PART 1: EXTENSIONS
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- PART 2: CUSTOM TYPES AND ENUMS
-- ============================================================================

-- Submission tiers (renamed from request_tier)
DO $$ BEGIN
  CREATE TYPE submission_tier AS ENUM ('starter', 'standard', 'premium', 'video', 'video_pro', 'elite');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Submission privacy
DO $$ BEGIN
  CREATE TYPE submission_privacy AS ENUM ('public', 'private');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Verdict format
DO $$ BEGIN
  CREATE TYPE verdict_format AS ENUM ('text', 'video');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;


-- Expert status
DO $$ BEGIN
  CREATE TYPE expert_status AS ENUM ('pending', 'approved', 'rejected', 'suspended');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Expert tier
DO $$ BEGIN
  CREATE TYPE expert_tier AS ENUM ('standard', 'senior', 'expert', 'specialist');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Submission status
DO $$ BEGIN
  CREATE TYPE submission_status AS ENUM ('draft', 'pending', 'in_progress', 'completed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Submission category
DO $$ BEGIN
  CREATE TYPE submission_category AS ENUM ('relationship', 'career', 'mental_wellness', 'legal', 'health', 'financial');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Consensus confidence
DO $$ BEGIN
  CREATE TYPE consensus_confidence AS ENUM ('high', 'moderate', 'split');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ============================================================================
-- PART 3: CORE TABLES
-- ============================================================================

-- User profiles (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE,
  full_name TEXT,
  display_name TEXT,
  avatar_url TEXT,
  country TEXT,
  age_range TEXT,
  gender TEXT,
  bio TEXT,

  -- Credit system
  credits DECIMAL(10,2) DEFAULT 0 CONSTRAINT chk_credits_non_negative CHECK (credits >= 0),
  total_earned DECIMAL(10,2) DEFAULT 0,
  total_spent DECIMAL(10,2) DEFAULT 0,

  -- Public credit (earned from public submissions)
  public_credit DECIMAL(10,2) DEFAULT 0,

  -- Activity tracking
  total_submissions INTEGER DEFAULT 0,
  total_verdicts INTEGER DEFAULT 0,
  last_active_at TIMESTAMPTZ DEFAULT NOW(),

  -- Onboarding
  onboarding_completed BOOLEAN DEFAULT FALSE,
  onboarding_completed_at TIMESTAMPTZ,
  email_verified BOOLEAN DEFAULT FALSE,
  guidelines_accepted BOOLEAN DEFAULT FALSE,
  guidelines_accepted_at TIMESTAMPTZ,

  -- Expert status
  is_expert BOOLEAN DEFAULT FALSE,
  expert_tier expert_tier DEFAULT 'standard',
  expert_since TIMESTAMPTZ,
  expert_training_completed BOOLEAN DEFAULT FALSE,

  -- Admin
  is_admin BOOLEAN DEFAULT FALSE,

  -- Preferences
  notification_preferences JSONB DEFAULT '{}',
  privacy_settings JSONB DEFAULT '{}',

  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Submissions (main content table - renamed from verdict_requests)
CREATE TABLE IF NOT EXISTS submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  -- Category
  category submission_category NOT NULL,

  -- Content
  title TEXT,
  situation TEXT NOT NULL,
  question TEXT NOT NULL,
  context TEXT,

  -- Media (optional attachments)
  media_urls TEXT[] DEFAULT '{}',

  -- Configuration
  tier submission_tier DEFAULT 'starter',
  privacy submission_privacy DEFAULT 'public',
  target_verdict_count INTEGER DEFAULT 3 CHECK (target_verdict_count >= 1 AND target_verdict_count <= 10),
  received_verdict_count INTEGER DEFAULT 0,

  -- Pricing
  price_cents INTEGER DEFAULT 2900,
  credits_cost DECIMAL(10,2) DEFAULT 0,
  credits_applied DECIMAL(10,2) DEFAULT 0,

  -- Public credit earned (if public)
  public_credit_earned DECIMAL(10,2) DEFAULT 0,

  -- Status
  status submission_status DEFAULT 'pending',

  -- Consensus (populated when completed)
  has_consensus BOOLEAN DEFAULT FALSE,

  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ
);

-- Verdicts (expert responses - renamed from verdict_responses)
CREATE TABLE IF NOT EXISTS verdicts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
  expert_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  -- Format
  format verdict_format DEFAULT 'text',

  -- Text verdict content
  verdict_text TEXT,

  -- Video verdict content
  video_url TEXT,
  video_duration_seconds INTEGER,
  transcript TEXT,

  -- Structured response
  verdict_position TEXT, -- The expert's clear verdict/recommendation (required on submit)
  key_points TEXT[] DEFAULT '{}', -- Main analysis points
  recommendation TEXT, -- Actionable next step
  caveats TEXT, -- What would change their verdict

  -- Quality metrics
  word_count INTEGER,

  -- Feedback tracking
  helpfulness_rating INTEGER CHECK (helpfulness_rating >= 1 AND helpfulness_rating <= 5),
  accuracy_rating INTEGER CHECK (accuracy_rating >= 1 AND accuracy_rating <= 5),
  feedback_comment TEXT,
  was_actionable BOOLEAN,

  -- Payment
  payout_amount DECIMAL(10,2) DEFAULT 0,
  payout_status TEXT DEFAULT 'pending' CHECK (payout_status IN ('pending', 'processing', 'paid', 'cancelled')),
  payout_id UUID REFERENCES payouts(id) ON DELETE SET NULL,

  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(submission_id, expert_id)
);

-- Consensus reports (AI-generated synthesis)
CREATE TABLE IF NOT EXISTS consensus_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES submissions(id) ON DELETE CASCADE UNIQUE,

  -- Agreement analysis
  agreement_percentage INTEGER CHECK (agreement_percentage >= 0 AND agreement_percentage <= 100),
  confidence consensus_confidence,

  -- Synthesis
  consensus_verdict TEXT, -- "X out of Y experts agree that..."
  key_agreements JSONB DEFAULT '[]', -- What all/most experts emphasized
  key_disagreements JSONB DEFAULT '[]', -- Where perspectives diverged
  dissenting_summary TEXT, -- Summary of minority view

  -- Metadata
  generated_at TIMESTAMPTZ DEFAULT NOW(),
  model_used TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- PART 4: EXPERT SYSTEM TABLES
-- ============================================================================

-- Expert credentials (consolidated from multiple verification tables)
CREATE TABLE IF NOT EXISTS expert_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,

  -- Professional info
  expertise_categories submission_category[] NOT NULL CHECK (array_length(expertise_categories, 1) > 0),
  job_title TEXT NOT NULL,
  company TEXT,
  industry TEXT,
  years_experience INTEGER NOT NULL,

  -- Credentials
  credentials_summary TEXT NOT NULL, -- Brief description of qualifications
  license_type TEXT, -- e.g., "Licensed Clinical Psychologist", "Bar Admitted Attorney"
  license_number TEXT,
  license_state TEXT,

  -- Verification links
  linkedin_url TEXT,
  portfolio_url TEXT,
  proof_document_url TEXT,

  -- LinkedIn verification data
  linkedin_verified BOOLEAN DEFAULT FALSE,
  linkedin_verified_at TIMESTAMPTZ,
  linkedin_connections INTEGER,

  -- Status
  status expert_status DEFAULT 'pending',
  rejection_reason TEXT,
  admin_notes TEXT,

  -- Review
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMPTZ,

  -- Expiry
  expires_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Expert performance metrics
CREATE TABLE IF NOT EXISTS expert_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,

  -- Volume
  total_verdicts INTEGER DEFAULT 0,
  verdicts_this_month INTEGER DEFAULT 0,

  -- Quality scores (0-100)
  overall_score DECIMAL(5,2) DEFAULT 50.00,
  helpfulness_score DECIMAL(5,2) DEFAULT 50.00,
  accuracy_score DECIMAL(5,2) DEFAULT 50.00,

  -- Response metrics
  avg_response_time_hours DECIMAL(5,2),
  avg_verdict_length INTEGER,

  -- Tier progression
  tier expert_tier DEFAULT 'standard',
  tier_updated_at TIMESTAMPTZ,

  -- Streaks
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_verdict_at TIMESTAMPTZ,

  -- Earnings
  total_earned_cents INTEGER DEFAULT 0,
  pending_payout_cents INTEGER DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Expert payout accounts (Stripe Connect)
CREATE TABLE IF NOT EXISTS expert_payout_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expert_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,

  stripe_account_id TEXT NOT NULL UNIQUE,
  account_type TEXT DEFAULT 'express' CHECK (account_type IN ('express', 'standard', 'custom')),

  charges_enabled BOOLEAN DEFAULT FALSE,
  payouts_enabled BOOLEAN DEFAULT FALSE,
  details_submitted BOOLEAN DEFAULT FALSE,

  country TEXT,
  default_currency TEXT DEFAULT 'usd',

  verification_status TEXT DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'restricted', 'disabled')),

  onboarding_link TEXT,
  onboarding_expires_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Payouts
CREATE TABLE IF NOT EXISTS payouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expert_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  gross_amount_cents INTEGER NOT NULL CHECK (gross_amount_cents > 0),
  fee_amount_cents INTEGER NOT NULL DEFAULT 0 CHECK (fee_amount_cents >= 0),
  net_amount_cents INTEGER NOT NULL CHECK (net_amount_cents >= 0),
  currency TEXT DEFAULT 'usd',

  stripe_transfer_id TEXT,
  stripe_payout_id TEXT,

  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled')),

  period_start TIMESTAMPTZ,
  period_end TIMESTAMPTZ,
  verdicts_count INTEGER DEFAULT 0,

  completed_at TIMESTAMPTZ,
  failed_at TIMESTAMPTZ,
  failure_reason TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- PART 5: CREDIT & PAYMENT TABLES
-- ============================================================================

-- Credit packages for purchase
CREATE TABLE IF NOT EXISTS credit_packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  credits DECIMAL(10,2) NOT NULL,
  price_cents INTEGER NOT NULL,
  stripe_price_id TEXT UNIQUE,
  popular BOOLEAN DEFAULT FALSE,
  description TEXT,
  active BOOLEAN DEFAULT TRUE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Pricing configuration
CREATE TABLE IF NOT EXISTS pricing_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tier submission_tier NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,

  -- Pricing
  price_cents INTEGER NOT NULL,
  expert_payout_cents INTEGER NOT NULL, -- Per expert

  -- Configuration
  expert_count INTEGER NOT NULL,
  format verdict_format NOT NULL,
  includes_consensus BOOLEAN DEFAULT FALSE,

  -- Features
  features JSONB DEFAULT '[]',

  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Transactions (all financial transactions)
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  type TEXT NOT NULL CHECK (type IN ('credit_purchase', 'submission_payment', 'refund', 'payout', 'public_credit')),

  amount_cents INTEGER NOT NULL,
  currency TEXT DEFAULT 'usd',
  credits_amount DECIMAL(10,2),

  description TEXT,

  -- Stripe data
  stripe_session_id TEXT,
  stripe_payment_intent_id TEXT,

  -- References
  submission_id UUID REFERENCES submissions(id),
  payout_id UUID REFERENCES payouts(id),

  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'refunded')),

  metadata JSONB DEFAULT '{}',

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Credit transactions audit log
CREATE TABLE IF NOT EXISTS credit_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  amount DECIMAL(10,2) NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('earned', 'spent', 'purchased', 'refunded', 'public_credit', 'bonus')),

  description TEXT NOT NULL,
  source TEXT, -- 'payment', 'submission', 'public_submission', 'bonus', etc.
  source_id UUID,

  balance_before DECIMAL(10,2),
  balance_after DECIMAL(10,2),

  metadata JSONB DEFAULT '{}',

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- PART 6: CONTENT ARCHIVE (Public Submissions)
-- ============================================================================

-- Archived submissions (anonymized public submissions)
CREATE TABLE IF NOT EXISTS submission_archive (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  original_submission_id UUID REFERENCES submissions(id) ON DELETE SET NULL,

  -- Anonymized content
  category submission_category NOT NULL,
  situation_anonymized TEXT NOT NULL,
  question TEXT NOT NULL,

  -- Verdicts summary
  verdict_count INTEGER NOT NULL,
  consensus_confidence consensus_confidence,
  consensus_verdict TEXT,

  -- Engagement
  view_count INTEGER DEFAULT 0,
  helpful_count INTEGER DEFAULT 0,

  -- SEO
  slug TEXT UNIQUE,

  -- Metadata
  archived_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- PART 7: NOTIFICATIONS
-- ============================================================================

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,

  metadata JSONB DEFAULT '{}',

  read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Notification preferences
CREATE TABLE IF NOT EXISTS notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,

  -- Email preferences
  email_verdict_received BOOLEAN DEFAULT TRUE,
  email_submission_complete BOOLEAN DEFAULT TRUE,
  email_earnings BOOLEAN DEFAULT TRUE,
  email_marketing BOOLEAN DEFAULT FALSE,
  email_weekly_digest BOOLEAN DEFAULT TRUE,

  -- Push preferences
  push_enabled BOOLEAN DEFAULT TRUE,
  push_verdict_received BOOLEAN DEFAULT TRUE,
  push_earnings BOOLEAN DEFAULT TRUE,

  -- Frequency
  digest_frequency TEXT DEFAULT 'weekly' CHECK (digest_frequency IN ('daily', 'weekly', 'never')),

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- PART 8: AUTHENTICATION & GDPR
-- ============================================================================

-- Password resets
CREATE TABLE IF NOT EXISTS password_resets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Email verifications
CREATE TABLE IF NOT EXISTS email_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User consents
CREATE TABLE IF NOT EXISTS user_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  consent_type TEXT NOT NULL CHECK (consent_type IN ('marketing', 'analytics', 'terms', 'privacy')),
  granted BOOLEAN NOT NULL,
  granted_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,

  policy_version TEXT,
  ip_address INET,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE (user_id, consent_type)
);

-- Data deletion requests
CREATE TABLE IF NOT EXISTS data_deletion_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'cancelled')),

  requested_at TIMESTAMPTZ DEFAULT NOW(),
  processed_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,

  deletion_log JSONB DEFAULT '{}',

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- PART 9: MODERATION & SUPPORT
-- ============================================================================

-- Content reports
CREATE TABLE IF NOT EXISTS content_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID REFERENCES profiles(id),

  submission_id UUID REFERENCES submissions(id),
  verdict_id UUID REFERENCES verdicts(id),

  reason TEXT NOT NULL CHECK (reason IN ('inappropriate', 'spam', 'harassment', 'misinformation', 'other')),
  details TEXT,

  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewing', 'resolved', 'dismissed')),

  reviewed_by UUID REFERENCES profiles(id),
  review_notes TEXT,
  action_taken TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

-- Support tickets
CREATE TABLE IF NOT EXISTS support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,

  priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'waiting', 'resolved', 'closed')),

  assigned_to UUID REFERENCES profiles(id),

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

-- Support ticket replies
CREATE TABLE IF NOT EXISTS support_ticket_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id),

  message TEXT NOT NULL,
  is_staff_reply BOOLEAN DEFAULT FALSE,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- PART 10: AUDIT & ADMIN
-- ============================================================================

-- Admin audit log
CREATE TABLE IF NOT EXISTS admin_audit_log (
  id BIGSERIAL PRIMARY KEY,
  admin_id UUID NOT NULL REFERENCES profiles(id),
  admin_email TEXT NOT NULL,

  action TEXT NOT NULL,
  resource_type TEXT,
  resource_id UUID,

  details JSONB,

  ip_address INET,
  user_agent TEXT,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- PART 11: TRIGGERS
-- ============================================================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_submissions_updated_at BEFORE UPDATE ON submissions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_verdicts_updated_at BEFORE UPDATE ON verdicts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_expert_credentials_updated_at BEFORE UPDATE ON expert_credentials
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_expert_metrics_updated_at BEFORE UPDATE ON expert_metrics
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_expert_payout_accounts_updated_at BEFORE UPDATE ON expert_payout_accounts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payouts_updated_at BEFORE UPDATE ON payouts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notification_preferences_updated_at BEFORE UPDATE ON notification_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_support_tickets_updated_at BEFORE UPDATE ON support_tickets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- PART 12: INDEXES
-- ============================================================================

-- Profile indexes
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_is_expert ON profiles(is_expert) WHERE is_expert = TRUE;
CREATE INDEX IF NOT EXISTS idx_profiles_expert_tier ON profiles(expert_tier) WHERE is_expert = TRUE;

-- Submission indexes
CREATE INDEX IF NOT EXISTS idx_submissions_user ON submissions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON submissions(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_pending ON submissions(status, created_at ASC) WHERE status = 'pending';
CREATE INDEX IF NOT EXISTS idx_submissions_category ON submissions(category);
CREATE INDEX IF NOT EXISTS idx_submissions_privacy ON submissions(privacy);

-- Verdict indexes
CREATE INDEX IF NOT EXISTS idx_verdicts_submission ON verdicts(submission_id);
CREATE INDEX IF NOT EXISTS idx_verdicts_expert ON verdicts(expert_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_verdicts_payout_status ON verdicts(payout_status) WHERE payout_status = 'pending';

-- Expert indexes
CREATE INDEX IF NOT EXISTS idx_expert_credentials_user ON expert_credentials(user_id);
CREATE INDEX IF NOT EXISTS idx_expert_credentials_status ON expert_credentials(status);
CREATE INDEX IF NOT EXISTS idx_expert_credentials_categories ON expert_credentials USING GIN(expertise_categories);
CREATE INDEX IF NOT EXISTS idx_expert_metrics_user ON expert_metrics(user_id);
CREATE INDEX IF NOT EXISTS idx_expert_payout_accounts_expert ON expert_payout_accounts(expert_id);

-- Transaction indexes
CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);
CREATE INDEX IF NOT EXISTS idx_credit_transactions_user ON credit_transactions(user_id, created_at DESC);

-- Notification indexes
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notification_preferences_user ON notification_preferences(user_id);

-- Archive indexes
CREATE INDEX IF NOT EXISTS idx_submission_archive_category ON submission_archive(category);
CREATE INDEX IF NOT EXISTS idx_submission_archive_slug ON submission_archive(slug);

-- Payout indexes
CREATE INDEX IF NOT EXISTS idx_payouts_expert ON payouts(expert_id);
CREATE INDEX IF NOT EXISTS idx_payouts_status ON payouts(status);

-- Soft delete index
CREATE INDEX IF NOT EXISTS idx_submissions_active ON submissions(user_id, created_at DESC) WHERE deleted_at IS NULL;

-- Expert queue index (find pending submissions by category)
CREATE INDEX IF NOT EXISTS idx_submissions_expert_queue ON submissions(category, status, created_at ASC) WHERE status = 'pending';

-- Unique constraints for Stripe idempotency
CREATE UNIQUE INDEX IF NOT EXISTS idx_transactions_stripe_session_unique
ON transactions(stripe_session_id) WHERE stripe_session_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_transactions_stripe_intent_unique
ON transactions(stripe_payment_intent_id) WHERE stripe_payment_intent_id IS NOT NULL;

-- ============================================================================
-- PART 13: STORAGE BUCKETS
-- ============================================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('submissions', 'submissions', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('verdicts', 'verdicts', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('expert-credentials', 'expert-credentials', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY storage_submissions_select ON storage.objects FOR SELECT
  USING (bucket_id = 'submissions');

CREATE POLICY storage_submissions_insert ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'submissions' AND auth.uid() IS NOT NULL);

CREATE POLICY storage_verdicts_select ON storage.objects FOR SELECT
  USING (bucket_id = 'verdicts');

CREATE POLICY storage_verdicts_insert ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'verdicts' AND auth.uid() IS NOT NULL);

CREATE POLICY storage_credentials_select ON storage.objects FOR SELECT
  USING (bucket_id = 'expert-credentials' AND auth.uid()::TEXT = (storage.foldername(name))[1]);

CREATE POLICY storage_credentials_insert ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'expert-credentials' AND auth.uid()::TEXT = (storage.foldername(name))[1]);

-- ============================================================================
-- PART 14: RPC FUNCTIONS - CREDITS
-- ============================================================================

-- Atomic credit spend
CREATE OR REPLACE FUNCTION spend_credits(
  p_user_id UUID,
  p_amount DECIMAL,
  p_submission_id UUID DEFAULT NULL,
  p_description TEXT DEFAULT 'Credits spent'
)
RETURNS TABLE(success BOOLEAN, new_balance DECIMAL, message TEXT) AS $$
DECLARE
  current_balance DECIMAL;
  updated_balance DECIMAL;
BEGIN
  -- Lock user row
  SELECT credits INTO current_balance FROM profiles WHERE id = p_user_id FOR UPDATE;

  IF NOT FOUND THEN
    RETURN QUERY SELECT FALSE, 0::DECIMAL, 'User not found'::TEXT;
    RETURN;
  END IF;

  IF current_balance < p_amount THEN
    RETURN QUERY SELECT FALSE, current_balance, 'Insufficient credits'::TEXT;
    RETURN;
  END IF;

  -- Deduct credits
  UPDATE profiles
  SET credits = credits - p_amount,
      total_spent = total_spent + p_amount,
      updated_at = NOW()
  WHERE id = p_user_id
  RETURNING credits INTO updated_balance;

  -- Log transaction
  INSERT INTO credit_transactions (user_id, amount, type, description, source, source_id, balance_before, balance_after)
  VALUES (p_user_id, -p_amount, 'spent', p_description, 'submission', p_submission_id, current_balance, updated_balance);

  RETURN QUERY SELECT TRUE, updated_balance, 'Credits spent successfully'::TEXT;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Award public credit
CREATE OR REPLACE FUNCTION award_public_credit(
  p_user_id UUID,
  p_amount DECIMAL,
  p_submission_id UUID,
  p_description TEXT DEFAULT 'Public submission credit'
)
RETURNS BOOLEAN AS $$
DECLARE
  current_balance DECIMAL;
BEGIN
  SELECT credits INTO current_balance FROM profiles WHERE id = p_user_id;

  -- Update balance
  UPDATE profiles
  SET credits = credits + p_amount,
      public_credit = public_credit + p_amount,
      updated_at = NOW()
  WHERE id = p_user_id;

  -- Log transaction
  INSERT INTO credit_transactions (user_id, amount, type, description, source, source_id, balance_before, balance_after)
  VALUES (p_user_id, p_amount, 'public_credit', p_description, 'public_submission', p_submission_id, current_balance, current_balance + p_amount);

  -- Update submission
  UPDATE submissions SET public_credit_earned = p_amount WHERE id = p_submission_id;

  RETURN TRUE;
EXCEPTION WHEN OTHERS THEN
  RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Process credit purchase
CREATE OR REPLACE FUNCTION process_credit_purchase(
  p_user_id UUID,
  p_credits DECIMAL,
  p_stripe_session_id TEXT,
  p_amount_cents INTEGER,
  p_description TEXT DEFAULT 'Credit purchase'
)
RETURNS TABLE(success BOOLEAN, new_balance DECIMAL, message TEXT, already_processed BOOLEAN) AS $$
DECLARE
  existing_tx_id UUID;
  current_balance DECIMAL;
  updated_balance DECIMAL;
BEGIN
  -- Check for existing completed transaction (idempotency)
  SELECT id INTO existing_tx_id FROM transactions
  WHERE stripe_session_id = p_stripe_session_id AND status = 'completed';

  IF existing_tx_id IS NOT NULL THEN
    SELECT credits INTO current_balance FROM profiles WHERE id = p_user_id;
    RETURN QUERY SELECT TRUE, COALESCE(current_balance, 0::DECIMAL), 'Already processed'::TEXT, TRUE;
    RETURN;
  END IF;

  -- Lock user row
  SELECT credits INTO current_balance FROM profiles WHERE id = p_user_id FOR UPDATE;

  IF NOT FOUND THEN
    RETURN QUERY SELECT FALSE, 0::DECIMAL, 'User not found'::TEXT, FALSE;
    RETURN;
  END IF;

  -- Add credits
  UPDATE profiles
  SET credits = credits + p_credits,
      total_earned = total_earned + p_credits,
      updated_at = NOW()
  WHERE id = p_user_id
  RETURNING credits INTO updated_balance;

  -- Create transaction record
  INSERT INTO transactions (user_id, stripe_session_id, type, status, amount_cents, credits_amount, description)
  VALUES (p_user_id, p_stripe_session_id, 'credit_purchase', 'completed', p_amount_cents, p_credits, p_description)
  ON CONFLICT (stripe_session_id) WHERE stripe_session_id IS NOT NULL
  DO UPDATE SET status = 'completed', credits_amount = p_credits, updated_at = NOW();

  -- Log credit transaction
  INSERT INTO credit_transactions (user_id, amount, type, description, source, balance_before, balance_after, metadata)
  VALUES (p_user_id, p_credits, 'purchased', p_description, 'stripe', current_balance, updated_balance,
    jsonb_build_object('stripe_session_id', p_stripe_session_id, 'amount_cents', p_amount_cents));

  RETURN QUERY SELECT TRUE, updated_balance, 'Credits added successfully'::TEXT, FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- PART 15: RPC FUNCTIONS - VERDICTS
-- ============================================================================

-- Increment verdict count and auto-complete
CREATE OR REPLACE FUNCTION increment_verdict_count(p_submission_id UUID)
RETURNS submissions AS $$
DECLARE
  updated_row submissions;
BEGIN
  UPDATE submissions
  SET received_verdict_count = received_verdict_count + 1,
      status = CASE
        WHEN received_verdict_count + 1 >= target_verdict_count THEN 'completed'::submission_status
        ELSE 'in_progress'::submission_status
      END,
      completed_at = CASE
        WHEN received_verdict_count + 1 >= target_verdict_count THEN NOW()
        ELSE NULL
      END,
      updated_at = NOW()
  WHERE id = p_submission_id
  RETURNING * INTO updated_row;

  IF updated_row.id IS NULL THEN
    RAISE EXCEPTION 'Submission % not found', p_submission_id;
  END IF;

  RETURN updated_row;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update expert metrics after verdict
CREATE OR REPLACE FUNCTION update_expert_metrics_after_verdict(p_expert_id UUID)
RETURNS VOID AS $$
BEGIN
  INSERT INTO expert_metrics (user_id, total_verdicts, last_verdict_at)
  VALUES (p_expert_id, 1, NOW())
  ON CONFLICT (user_id) DO UPDATE SET
    total_verdicts = expert_metrics.total_verdicts + 1,
    verdicts_this_month = CASE
      WHEN date_trunc('month', expert_metrics.last_verdict_at) = date_trunc('month', NOW())
      THEN expert_metrics.verdicts_this_month + 1
      ELSE 1
    END,
    last_verdict_at = NOW(),
    current_streak = CASE
      WHEN expert_metrics.last_verdict_at > NOW() - INTERVAL '25 hours'
      THEN expert_metrics.current_streak + 1
      ELSE 1
    END,
    longest_streak = GREATEST(expert_metrics.longest_streak,
      CASE
        WHEN expert_metrics.last_verdict_at > NOW() - INTERVAL '25 hours'
        THEN expert_metrics.current_streak + 1
        ELSE 1
      END),
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- PART 16: RPC FUNCTIONS - NOTIFICATIONS
-- ============================================================================

CREATE OR REPLACE FUNCTION create_notification(
  p_user_id UUID,
  p_type TEXT,
  p_title TEXT,
  p_message TEXT,
  p_metadata JSONB DEFAULT '{}'
)
RETURNS UUID AS $$
DECLARE
  new_id UUID;
BEGIN
  INSERT INTO notifications (user_id, type, title, message, metadata)
  VALUES (p_user_id, p_type, p_title, p_message, p_metadata)
  RETURNING id INTO new_id;
  RETURN new_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION mark_notifications_read(p_user_id UUID)
RETURNS INTEGER AS $$
DECLARE
  updated_count INTEGER;
BEGIN
  UPDATE notifications SET read = TRUE, read_at = NOW()
  WHERE user_id = p_user_id AND read = FALSE;
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  RETURN updated_count;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- PART 17: ROW LEVEL SECURITY
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE verdicts ENABLE ROW LEVEL SECURITY;
ALTER TABLE consensus_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE expert_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE expert_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE expert_payout_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE submission_archive ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE data_deletion_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_ticket_replies ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can read all profiles, update their own
CREATE POLICY profiles_select ON profiles FOR SELECT USING (true);
CREATE POLICY profiles_update ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY profiles_insert ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Submissions: Users can CRUD their own, experts can read pending
CREATE POLICY submissions_select_own ON submissions FOR SELECT
  USING (user_id = auth.uid() OR deleted_at IS NULL);
CREATE POLICY submissions_insert ON submissions FOR INSERT
  WITH CHECK (user_id = auth.uid());
CREATE POLICY submissions_update ON submissions FOR UPDATE
  USING (user_id = auth.uid());
CREATE POLICY submissions_delete ON submissions FOR DELETE
  USING (user_id = auth.uid());

-- Verdicts: Experts can insert for pending submissions, users can read for their submissions
CREATE POLICY verdicts_select ON verdicts FOR SELECT
  USING (
    expert_id = auth.uid() OR
    submission_id IN (SELECT id FROM submissions WHERE user_id = auth.uid())
  );
CREATE POLICY verdicts_insert ON verdicts FOR INSERT
  WITH CHECK (
    expert_id = auth.uid() AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_expert = TRUE)
  );
CREATE POLICY verdicts_update ON verdicts FOR UPDATE
  USING (expert_id = auth.uid());

-- Consensus reports: Viewable by submission owner
CREATE POLICY consensus_select ON consensus_reports FOR SELECT
  USING (submission_id IN (SELECT id FROM submissions WHERE user_id = auth.uid()));

-- Expert credentials: Users can manage their own
CREATE POLICY expert_credentials_select ON expert_credentials FOR SELECT
  USING (user_id = auth.uid());
CREATE POLICY expert_credentials_insert ON expert_credentials FOR INSERT
  WITH CHECK (user_id = auth.uid());
CREATE POLICY expert_credentials_update ON expert_credentials FOR UPDATE
  USING (user_id = auth.uid());

-- Expert metrics: Users can read their own
CREATE POLICY expert_metrics_select ON expert_metrics FOR SELECT
  USING (user_id = auth.uid());

-- Expert payout accounts: Users can manage their own
CREATE POLICY expert_payout_accounts_all ON expert_payout_accounts
  USING (expert_id = auth.uid());

-- Payouts: Experts can read their own
CREATE POLICY payouts_select ON payouts FOR SELECT
  USING (expert_id = auth.uid());

-- Credit packages & pricing: Public read
CREATE POLICY credit_packages_select ON credit_packages FOR SELECT USING (active = TRUE);
CREATE POLICY pricing_config_select ON pricing_config FOR SELECT USING (active = TRUE);

-- Transactions: Users can read their own
CREATE POLICY transactions_select ON transactions FOR SELECT
  USING (user_id = auth.uid());

-- Credit transactions: Users can read their own
CREATE POLICY credit_transactions_select ON credit_transactions FOR SELECT
  USING (user_id = auth.uid());

-- Submission archive: Public read
CREATE POLICY submission_archive_select ON submission_archive FOR SELECT USING (true);

-- Notifications: Users can read/update their own
CREATE POLICY notifications_select ON notifications FOR SELECT
  USING (user_id = auth.uid());
CREATE POLICY notifications_update ON notifications FOR UPDATE
  USING (user_id = auth.uid());

-- Notification preferences: Users can manage their own
CREATE POLICY notification_preferences_all ON notification_preferences
  USING (user_id = auth.uid());

-- User consents: Users can manage their own
CREATE POLICY user_consents_all ON user_consents
  USING (user_id = auth.uid());

-- Data deletion requests: Users can create/read their own
CREATE POLICY data_deletion_select ON data_deletion_requests FOR SELECT
  USING (user_id = auth.uid());
CREATE POLICY data_deletion_insert ON data_deletion_requests FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Content reports: Users can create, admins can read all
CREATE POLICY content_reports_insert ON content_reports FOR INSERT
  WITH CHECK (reporter_id = auth.uid());
CREATE POLICY content_reports_select ON content_reports FOR SELECT
  USING (reporter_id = auth.uid());

-- Support tickets: Users can manage their own
CREATE POLICY support_tickets_select ON support_tickets FOR SELECT
  USING (user_id = auth.uid());
CREATE POLICY support_tickets_insert ON support_tickets FOR INSERT
  WITH CHECK (user_id = auth.uid());
CREATE POLICY support_tickets_update ON support_tickets FOR UPDATE
  USING (user_id = auth.uid());

-- Support ticket replies: Users can read/create for their tickets
CREATE POLICY support_ticket_replies_select ON support_ticket_replies FOR SELECT
  USING (ticket_id IN (SELECT id FROM support_tickets WHERE user_id = auth.uid()));
CREATE POLICY support_ticket_replies_insert ON support_ticket_replies FOR INSERT
  WITH CHECK (
    user_id = auth.uid() AND
    ticket_id IN (SELECT id FROM support_tickets WHERE user_id = auth.uid())
  );

-- ============================================================================
-- PART 18: SEED DATA - PRICING CONFIG
-- ============================================================================

INSERT INTO pricing_config (tier, name, description, price_cents, expert_payout_cents, expert_count, format, includes_consensus, features) VALUES
  ('starter', 'Starter', '3 text verdicts', 2900, 725, 3, 'text', FALSE, '["3 expert verdicts", "24-48 hour delivery"]'),
  ('standard', 'Standard', '3 text verdicts + consensus', 3900, 975, 3, 'text', TRUE, '["3 expert verdicts", "Consensus report", "24-48 hour delivery"]'),
  ('premium', 'Premium', '5 text verdicts + consensus', 5900, 885, 5, 'text', TRUE, '["5 expert verdicts", "Consensus report", "24-48 hour delivery"]'),
  ('video', 'Video', '3 video verdicts + consensus', 9900, 2475, 3, 'video', TRUE, '["3 video verdicts", "Consensus report", "Written summary", "24-48 hour delivery"]'),
  ('video_pro', 'Video Pro', '5 video verdicts + consensus', 14900, 2235, 5, 'video', TRUE, '["5 video verdicts", "Consensus report", "Written summary", "24-48 hour delivery"]'),
  ('elite', 'Elite', '5 video verdicts + specialist deep-dive', 29900, 3200, 6, 'video', TRUE, '["5 video verdicts", "1 specialist deep-dive", "Consensus report", "Written summary", "12 hour delivery"]')
ON CONFLICT (tier) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  price_cents = EXCLUDED.price_cents,
  expert_payout_cents = EXCLUDED.expert_payout_cents,
  expert_count = EXCLUDED.expert_count,
  format = EXCLUDED.format,
  includes_consensus = EXCLUDED.includes_consensus,
  features = EXCLUDED.features,
  updated_at = NOW();

-- ============================================================================
-- END OF SCHEMA
-- ============================================================================
