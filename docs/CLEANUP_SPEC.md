# VERDICT: Complete Cleanup Specification

> **Purpose:** Remove all community voting features, eliminate dead code, consolidate redundant systems
> **Goal:** Clean slate for expert-only "high stakes decision platform"
> **Date:** March 2026

---

## Executive Summary

The codebase has evolved with two competing visions (community voting vs expert verdicts) resulting in:
- **62 database tables** (many redundant/conflicting)
- **88+ judge components** (keeping)
- **Multiple abandoned features** (split tests, comparisons, A/B experiments)
- **Parallel V2 system** (delete entirely)

This spec defines exactly what to DELETE, KEEP, and CONSOLIDATE.

---

## PHASE 1: DATABASE CLEANUP

### 1.1 TABLES TO DROP (Community Voting / Dead)

| Table | Reason | Risk |
|-------|--------|------|
| `v2_community_voting.sql` (entire file) | Parallel community system | None - not in production |
| `user_credits` | Redundant with profiles.credits | Low - sync to profiles first |
| `verifications` | Generic legacy table | Low |
| `judge_availability` | Single boolean, unused | Low |
| `admin_notifications` | Use notifications + RLS | Medium |
| `admin_request_actions` | Redundant with request_status_transitions | Medium |
| `credit_audit_log` | Merge into credit_transactions | Low |
| `webhook_events_processed` | Should be Redis | Low |
| `rate_limits` | Should be Redis | Low |
| `popular_searches` | Analytics, not core | Low |

### 1.2 TABLES TO CONSOLIDATE

| Current Tables | Merge Into | Reason |
|----------------|------------|--------|
| `judge_reputation` + `judge_scores` | `judge_reputation` | Two conflicting tier systems |
| `payments` + `transactions` | `transactions` | Overlapping financial records |
| `verdict_quality_ratings` + `feedback_responses` | `verdict_feedback` | Two feedback systems |
| `content_flags` + `content_reports` | `content_moderation` | Split moderation tables |
| `expert_verification_requests` + `expert_verifications` + `judge_verifications` | `judge_credentials` | Three verification tables |

### 1.3 TABLES TO KEEP (Expert System Core)

**User & Auth:**
- `profiles` (core user table)
- `email_verifications`
- `password_resets`
- `user_consents`
- `data_deletion_requests`
- `data_exports`

**Request & Verdict:**
- `verdict_requests` (rename to `submissions`?)
- `verdict_responses` (rename to `verdicts`?)
- `decision_folders`

**Judge System:**
- `judge_reputation` (after consolidation)
- `judge_qualifications`
- `judge_demographics`
- `judge_credentials` (after consolidation)

**Payments:**
- `transactions` (after consolidation)
- `credit_transactions`
- `credit_packages`
- `credit_idempotency`
- `pricing_tiers`
- `judge_payout_accounts`
- `payouts`
- `judge_earnings`
- `tips`

**Engagement:**
- `notifications`
- `notification_preferences`
- `user_device_tokens`
- `achievements`
- `user_achievements`

**Moderation:**
- `content_moderation` (after consolidation)
- `content_moderation_logs`

**Support:**
- `support_tickets`
- `support_ticket_replies`
- `help_articles`
- `help_article_feedback`

**Admin:**
- `admin_audit_log`
- `admin_alerts`
- `request_status_transitions`

**Subscriptions (future):**
- `subscription_plans`
- `subscriptions`
- `payment_methods`

### 1.4 TABLES TO DROP (Unused Features)

| Table | Feature | Status |
|-------|---------|--------|
| `comparison_requests` | A/B comparisons | Abandoned |
| `comparison_verdicts` | A/B comparisons | Abandoned |
| `split_test_requests` | Split testing | Abandoned |
| `split_test_verdicts` | Split testing | Abandoned |
| `test_segments` | Demographic targeting | Never used |
| `profile_completion_steps` | Move to profiles JSONB | Cruft |

### 1.5 ENUMS TO CLEAN UP

**Keep:**
- `request_status` (draft, open, in_progress, closed, cancelled)
- `request_visibility` (public, private)
- `payment_status` (pending, completed, failed, refunded)
- `transaction_type` (credit_purchase, subscription_payment, payout, refund, tip)

**Consolidate:**
- `judge_tier` → Keep: rookie, regular, trusted, expert, elite
- Delete conflicting tier in `judge_scores`

**Drop:**
- `voter_tier` (juror, judge, magistrate, expert, oracle) - V2 community system
- Any comparison/split-test related enums

---

## PHASE 2: CODE CLEANUP

### 2.1 DIRECTORIES TO DELETE ENTIRELY

```
/app-v2/                           # Parallel community voting system
/components/retention/             # Community engagement hooks
/components/viral/                 # Growth hacks for community
/components/split-test/            # Abandoned feature
/components/comparison/            # Abandoned feature
/components/discovery/             # Feature discovery (unused)
/components/journey/               # Customer journey (unused)
/app/split-tests/                  # Split test pages
/app/comparisons/                  # Comparison pages
/app/landing-v2/                   # Abandoned landing
/app/discover/                     # Old discovery
/app/case-studies/                 # Unused educational
/app/dilemmas/                     # Redundant naming
```

### 2.2 FILES TO DELETE

**API Routes:**
```
/app/api/split-tests/              # Entire directory
/app/api/comparisons/              # Entire directory
/app/api/consensus/                # Community consensus
```

**Pages:**
```
/app/feed/page.tsx                 # Community judging feed (1,235 lines)
/app/dating-feedback/              # Category-specific (redundant)
/app/appearance-check/             # Category-specific (redundant)
/app/outfit-check/                 # Category-specific (redundant)
/app/career-decisions/             # Category-specific (redundant)
/app/startup-decisions/            # Category-specific (redundant)
/app/workspace/page-original.tsx   # Legacy
/app/start/page.tsx                # Duplicate onboarding (keep start-simple)
```

**Components:**
```
/components/landing/before-after-examples.tsx
/components/landing/economy-explanation.tsx
/components/landing/judge-showcase.tsx          # Community focused
/components/landing/product-demo.tsx
/components/personalization/DynamicHero.tsx
/components/ViralGrowthHub.tsx
/components/feed/                               # Community feed components
/components/consensus/ConsensusAnalysis.tsx     # Community consensus
```

**Lib:**
```
/lib/ab-testing.ts
/lib/experiments/ab-testing.tsx
/lib/viral-content.ts
/lib/consensus.ts                               # Community consensus
```

### 2.3 DIRECTORIES TO KEEP (Expert System)

```
/components/judge/                 # 88 files - KEEP ALL
/components/submit/                # Submission flow
/components/results/               # Results display
/components/dashboard/             # User dashboard
/components/trust/                 # Trust signals
/components/feedback/              # Verdict feedback
/components/ui/                    # Base UI
/components/auth/                  # Authentication
/components/profile/               # User profiles

/app/judge/                        # Judge pages
/app/submit/                       # Submit flow
/app/requests/                     # Request management
/app/results/                      # Results viewing
/app/dashboard/                    # User dashboard
/app/my-verdicts/                  # Judge history
/app/my-requests/                  # User history
/app/become-a-judge/               # Judge signup
/app/credits/                      # Credit system
/app/auth/                         # Authentication
/app/settings/                     # User settings

/app/api/judge/                    # Judge API (15+ routes)
/app/api/requests/                 # Request API
/app/api/feedback/                 # Feedback API
/app/api/credits/                  # Credits API

/lib/judge/                        # Judge utilities
/lib/supabase/                     # Database clients
/lib/auth/                         # Auth utilities
/lib/moderation/                   # Content moderation
/lib/verdicts.ts                   # Core verdict logic
/lib/credits.ts                    # Credit system
/lib/profile.ts                    # User profiles
```

### 2.4 LANDING PAGES - CONSOLIDATE

**Keep ONE:**
```
/components/landing/HeroSection.tsx (or best performing)
/components/landing/Features.tsx
/components/landing/Pricing.tsx
/components/landing/Testimonials.tsx
/components/landing/FAQ.tsx
/components/landing/CTA.tsx
```

**Delete variants:**
```
/components/landing/SimplifiedHeroSection.tsx
/components/landing/OptimizedHero.tsx
/components/landing/EnhancedHero.tsx
/components/landing/StreamlinedLanding.tsx
[All other experimental variants]
```

---

## PHASE 3: SCHEMA CONSOLIDATION SQL

### 3.1 Judge Quality Consolidation

```sql
-- Migrate judge_scores data into judge_reputation
ALTER TABLE judge_reputation
ADD COLUMN consistency_score DECIMAL(5,2),
ADD COLUMN reasoning_quality_score DECIMAL(5,2),
ADD COLUMN helpfulness_score DECIMAL(5,2),
ADD COLUMN overall_score DECIMAL(5,2);

-- Migrate data
UPDATE judge_reputation jr
SET
  consistency_score = js.consistency_score,
  reasoning_quality_score = js.reasoning_quality_score,
  helpfulness_score = js.helpfulness_score,
  overall_score = js.overall_score
FROM judge_scores js
WHERE jr.user_id = js.judge_id;

-- Drop redundant table
DROP TABLE judge_scores;
```

### 3.2 Feedback Consolidation

```sql
-- Create unified feedback table
CREATE TABLE verdict_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  verdict_id UUID REFERENCES verdict_responses(id) ON DELETE CASCADE,
  rater_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  helpfulness INTEGER CHECK (helpfulness BETWEEN 1 AND 5),
  accuracy INTEGER CHECK (accuracy BETWEEN 1 AND 5),
  constructiveness INTEGER CHECK (constructiveness BETWEEN 1 AND 5),
  overall INTEGER CHECK (overall BETWEEN 1 AND 5),
  was_actionable BOOLEAN,
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(verdict_id, rater_id)
);

-- Migrate from verdict_quality_ratings
INSERT INTO verdict_feedback (verdict_id, rater_id, helpfulness, accuracy, constructiveness, overall, created_at)
SELECT verdict_response_id, rater_id, helpfulness_rating, accuracy_rating, constructiveness_rating, overall_rating, created_at
FROM verdict_quality_ratings;

-- Migrate from feedback_responses
INSERT INTO verdict_feedback (verdict_id, rater_id, helpfulness, accuracy, constructiveness, was_actionable, comment, created_at)
SELECT verdict_response_id, user_id, helpfulness, accuracy, constructiveness, was_actionable, feedback_text, created_at
FROM feedback_responses
ON CONFLICT (verdict_id, rater_id) DO UPDATE SET
  was_actionable = EXCLUDED.was_actionable,
  comment = EXCLUDED.comment;

-- Drop old tables
DROP TABLE verdict_quality_ratings;
DROP TABLE feedback_responses;
```

### 3.3 Credentials Consolidation

```sql
-- Create unified credentials table
CREATE TABLE judge_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,

  -- LinkedIn verification
  linkedin_url TEXT,
  linkedin_verified BOOLEAN DEFAULT FALSE,
  linkedin_verified_at TIMESTAMPTZ,
  linkedin_connections INTEGER,
  linkedin_profile_data JSONB,

  -- Expert verification
  expertise_category TEXT,
  credentials_proof_url TEXT,
  industry TEXT,
  job_title TEXT,
  company TEXT,
  years_experience INTEGER,

  -- Status
  verification_status TEXT DEFAULT 'pending' CHECK (verification_status IN ('pending', 'approved', 'rejected')),
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMPTZ,
  rejection_reason TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Migrate and drop old tables
-- [Migration SQL here]

DROP TABLE expert_verification_requests;
DROP TABLE expert_verifications;
DROP TABLE judge_verifications;
DROP TABLE verifications;
```

### 3.4 Drop Community/Dead Tables

```sql
-- Community voting (V2)
DROP TABLE IF EXISTS situations CASCADE;
DROP TABLE IF EXISTS situation_votes CASCADE;
DROP TABLE IF EXISTS voting_streaks CASCADE;

-- Abandoned features
DROP TABLE IF EXISTS comparison_requests CASCADE;
DROP TABLE IF EXISTS comparison_verdicts CASCADE;
DROP TABLE IF EXISTS split_test_requests CASCADE;
DROP TABLE IF EXISTS split_test_verdicts CASCADE;
DROP TABLE IF EXISTS test_segments CASCADE;

-- Redundant tables
DROP TABLE IF EXISTS user_credits CASCADE;
DROP TABLE IF EXISTS admin_notifications CASCADE;
DROP TABLE IF EXISTS admin_request_actions CASCADE;
DROP TABLE IF EXISTS credit_audit_log CASCADE;
DROP TABLE IF EXISTS judge_availability CASCADE;
DROP TABLE IF EXISTS webhook_events_processed CASCADE;
DROP TABLE IF EXISTS rate_limits CASCADE;
DROP TABLE IF EXISTS popular_searches CASCADE;
DROP TABLE IF EXISTS profile_completion_steps CASCADE;

-- Drop unused enums
DROP TYPE IF EXISTS voter_tier CASCADE;
```

---

## PHASE 4: RENAME FOR CLARITY

### 4.1 Table Renames

| Current | New | Reason |
|---------|-----|--------|
| `verdict_requests` | `submissions` | Clearer for expert model |
| `verdict_responses` | `verdicts` | Simpler |
| `judge_reputation` | `judge_profiles` | After consolidation |

### 4.2 Column Renames

| Table | Current | New |
|-------|---------|-----|
| `profiles` | `is_judge` | `is_expert` |
| `submissions` | `expert_routing_enabled` | Remove (unused) |
| `submissions` | `community_vote_count` | Remove |

---

## PHASE 5: NEW SCHEMA ADDITIONS

### 5.1 Video Verdicts Support

```sql
ALTER TABLE verdicts ADD COLUMN format TEXT DEFAULT 'text' CHECK (format IN ('text', 'video'));
ALTER TABLE verdicts ADD COLUMN video_url TEXT;
ALTER TABLE verdicts ADD COLUMN video_duration_seconds INTEGER;
ALTER TABLE verdicts ADD COLUMN transcript TEXT;
```

### 5.2 Privacy/Public Toggle

```sql
ALTER TABLE submissions ADD COLUMN privacy TEXT DEFAULT 'public' CHECK (privacy IN ('public', 'private'));
ALTER TABLE submissions ADD COLUMN credit_earned DECIMAL(10,2) DEFAULT 0;
```

### 5.3 Consensus Report

```sql
CREATE TABLE consensus_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID REFERENCES submissions(id) ON DELETE CASCADE UNIQUE,
  agreement_percentage INTEGER,
  confidence_level TEXT CHECK (confidence_level IN ('high', 'moderate', 'split')),
  key_agreements JSONB,
  key_disagreements JSONB,
  dissenting_summary TEXT,
  generated_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## EXECUTION ORDER

### Step 1: Backup
```bash
pg_dump -Fc verdict_production > backup_before_cleanup.dump
```

### Step 2: Delete V2 System
- Delete `/app-v2/` directory
- Delete `/database/v2_community_voting.sql`
- Remove any V2 references in code

### Step 3: Delete Dead Code
- Delete directories listed in 2.1
- Delete files listed in 2.2
- Run TypeScript compiler to find broken imports
- Fix or delete broken references

### Step 4: Database Migrations
- Run consolidation migrations (3.1-3.4)
- Run drop statements
- Run rename statements
- Run new additions (5.1-5.3)

### Step 5: Code Updates
- Update all imports referencing deleted files
- Update database queries for renamed tables
- Update types/interfaces
- Run full test suite

### Step 6: Landing Page Consolidation
- Pick best performing landing variant
- Delete others
- Rebrand copy for "high stakes decisions"

### Step 7: Verification
- Full application smoke test
- Database integrity checks
- Remove any remaining dead code flagged by linter

---

## FILES AFFECTED SUMMARY

| Category | Count | Action |
|----------|-------|--------|
| Database tables to DROP | 19 | Delete |
| Database tables to CONSOLIDATE | 10 → 4 | Merge |
| Database tables to KEEP | 35 | Retain |
| Code directories to DELETE | 12 | Delete |
| Code files to DELETE | 50+ | Delete |
| Code directories to KEEP | 20+ | Retain |
| Landing variants to DELETE | 10+ | Consolidate |

---

## POST-CLEANUP VERIFICATION

- [ ] All TypeScript compiles without errors
- [ ] All database migrations applied successfully
- [ ] No orphaned foreign keys
- [ ] No unused imports
- [ ] Application boots and core flows work
- [ ] Judge dashboard functional
- [ ] Submit flow functional
- [ ] Credit system functional
- [ ] Auth flows functional

---

*End of Cleanup Specification*
