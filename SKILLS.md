# AskVerdict Engineering Standards

> **ALWAYS read this skill before writing, editing, or reviewing any code for the AskVerdict platform.**
> Triggers on: any code generation, refactoring, new feature implementation, API route creation, component building, database queries, authentication logic, payment integration, AI synthesis routes, i18n work, file uploads, or any architectural decision within the AskVerdict codebase.
> Do not skip this skill even for small changes — consistency is the point.

---

## Stack Reference

- **Framework**: Next.js App Router (verify exact version in package.json)
- **Language**: TypeScript 5.x — strict mode, no `any`
- **Styling**: Tailwind CSS v4 + Radix UI + CVA
- **Backend**: Supabase (Postgres + Auth + Storage) + Upstash Redis
- **Payments**: Stripe
- **AI**: OpenAI (Supreme Judge)
- **Email**: Resend
- **Validation**: Zod
- **State**: Zustand (client only)
- **i18n**: next-intl
- **Testing**: Vitest + Playwright
- **Monitoring**: Sentry + Logtail + Vercel Analytics

---

## PRE-CODE CHECKLIST

Before writing any code, confirm:

- [ ] Is this a Server Component or Client Component? Default to Server.
- [ ] Does this touch user data? Apply RLS check.
- [ ] Does this accept external input? Apply Zod schema at the boundary.
- [ ] Does this need a translated string? Use `next-intl`, never hardcode.
- [ ] Does this expose an API route? Apply rate limiting + auth guard.
- [ ] Does this involve payments or AI? Apply idempotency + error boundary.
- [ ] Will this work for RTL languages and non-Latin scripts?
- [ ] Am I duplicating something that already exists?
- [ ] Does this involve prices? Use the pricing system from `lib/pricing`, never hardcode.

---

## 1. TYPESCRIPT STANDARDS

### Never use `any`

```typescript
// WRONG
const data: any = await fetchVerdict()

// RIGHT
const data: VerdictResponse = await fetchVerdict()
```

### Define explicit interfaces for all domain entities

```typescript
// /types/verdict.ts
export interface Verdict {
  id: string
  submittedAt: Date
  status: VerdictStatus
  expertIds: string[]
  synthesisResult: SynthesisResult | null
  locale: string
}

export type VerdictStatus = 'pending' | 'in_review' | 'complete' | 'failed'
```

### Use `unknown` over `any` for catch blocks

```typescript
try {
  await submitVerdict(payload)
} catch (error) {
  const message = error instanceof Error ? error.message : 'Unknown error'
  logger.error('Verdict submission failed', { message })
}
```

### Zod is the boundary — validate all external input

```typescript
const VerdictSubmissionSchema = z.object({
  title: z.string().min(10).max(500),
  category: z.enum(['legal', 'medical', 'career', 'relationship']),
  description: z.string().min(50).max(5000),
  locale: z.string().min(2).max(10),
})

type VerdictSubmission = z.infer<typeof VerdictSubmissionSchema>
```

### Prefer `type` for unions/primitives, `interface` for objects

```typescript
type VerdictStatus = 'pending' | 'complete' | 'failed'
interface ExpertProfile { id: string; specialisms: string[] }
```

---

## 2. NEXT.JS APP ROUTER PATTERNS

### Server Components by default

Only add `'use client'` when you need: browser APIs, event handlers, useState/useEffect, or Zustand.

```typescript
// app/verdicts/[id]/page.tsx — Server Component (no directive needed)
export default async function VerdictPage({ params }: { params: { id: string } }) {
  const verdict = await getVerdict(params.id) // direct DB call, no API hop
  return <VerdictDetail verdict={verdict} />
}
```

### Route handlers — always validate, always guard

```typescript
// app/api/verdicts/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { ratelimit } from '@/lib/redis'

export async function POST(req: NextRequest) {
  // 1. Rate limit
  const ip = req.headers.get('x-forwarded-for') ?? 'anonymous'
  const { success } = await ratelimit.limit(ip)
  if (!success) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

  // 2. Auth
  const supabase = createRouteHandlerClient({ cookies })
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // 3. Validate
  const body = await req.json()
  const result = VerdictSubmissionSchema.safeParse(body)
  if (!result.success) return NextResponse.json({ error: result.error.flatten() }, { status: 400 })

  // 4. Business logic
  const verdict = await createVerdict(result.data, session.user.id)
  return NextResponse.json(verdict, { status: 201 })
}
```

### Data fetching — no waterfalls

```typescript
// WRONG — sequential
const verdict = await getVerdict(id)
const experts = await getExperts(verdict.expertIds)

// RIGHT — parallel
const [verdict, experts] = await Promise.all([
  getVerdict(id),
  getExperts(id),
])
```

### Error handling — use error.tsx boundaries

Every route segment that fetches data should have a co-located `error.tsx` and `loading.tsx`.

---

## 3. SUPABASE PATTERNS

### Always use RLS — never bypass it

Row Level Security must be enabled on every table. Never query with the service role key from client-accessible code.

```typescript
// WRONG — service role key in a client-accessible context
const supabase = createClient(url, SERVICE_ROLE_KEY)

// RIGHT — use auth helpers that respect RLS
const supabase = createServerComponentClient({ cookies })
```

### Typed Supabase client

Generate types from your schema and use them:

```typescript
import { Database } from '@/types/supabase'
const supabase = createServerComponentClient<Database>({ cookies })
```

Regenerate types after every schema migration:

```bash
npx supabase gen types typescript --project-id <id> > types/supabase.ts
```

### Connection pooling — use transaction mode for serverless

In Supabase dashboard, ensure PgBouncer is enabled in transaction mode. Serverless functions open/close connections on every invocation — without pooling this exhausts your connection limit under load.

### Migrations — never edit the database manually

All schema changes go through Supabase migrations:

```bash
npx supabase migration new <descriptive_name>
```

---

## 4. DATABASE SCHEMA STANDARDS

### Table naming

- **snake_case**, plural: `verdicts`, `expert_profiles`, `verdict_responses`
- Join tables: combine both table names: `verdict_experts`, `user_categories`
- Prefix related tables: `billing_transactions`, `billing_credits`, `billing_subscriptions`

```sql
-- WRONG
CREATE TABLE Verdict (...)
CREATE TABLE expertProfile (...)

-- RIGHT
CREATE TABLE verdicts (...)
CREATE TABLE expert_profiles (...)
```

### Column naming

- **snake_case** always: `created_at`, `user_id`, `is_active`
- Foreign keys: `<table_singular>_id`: `user_id`, `verdict_id`, `expert_id`
- Booleans: prefix with `is_`, `has_`, `can_`: `is_active`, `has_synthesis`, `can_expedite`
- Timestamps: suffix with `_at`: `created_at`, `updated_at`, `submitted_at`, `completed_at`
- Counts: suffix with `_count`: `response_count`, `verdict_count`

```sql
-- WRONG
visibleToUser BOOLEAN,
createdDate TIMESTAMP,
numResponses INTEGER

-- RIGHT
is_visible_to_user BOOLEAN,
created_at TIMESTAMPTZ,
response_count INTEGER
```

### Primary keys

Always use UUIDs, never auto-incrementing integers:

```sql
-- WRONG — exposes record count, predictable
id SERIAL PRIMARY KEY

-- RIGHT — unpredictable, safe to expose
id UUID PRIMARY KEY DEFAULT gen_random_uuid()
```

### Required columns on every table

```sql
CREATE TABLE example (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Add trigger for updated_at
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON example
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

The `update_updated_at_column()` function:

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

### Foreign keys

Always define explicit foreign key constraints with appropriate ON DELETE behavior:

```sql
-- For ownership relationships (delete children when parent deleted)
user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE

-- For reference relationships (prevent deletion if referenced)
category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT

-- For optional references (set null if referenced row deleted)
assigned_expert_id UUID REFERENCES expert_profiles(id) ON DELETE SET NULL
```

### Indexes

**Always index:**
- Foreign keys (Postgres doesn't auto-index these)
- Columns used in WHERE clauses
- Columns used in ORDER BY
- Columns used in JOIN conditions

```sql
-- Foreign key indexes
CREATE INDEX idx_verdicts_user_id ON verdicts(user_id);
CREATE INDEX idx_verdict_responses_verdict_id ON verdict_responses(verdict_id);
CREATE INDEX idx_verdict_responses_expert_id ON verdict_responses(expert_id);

-- Query pattern indexes
CREATE INDEX idx_verdicts_status ON verdicts(status);
CREATE INDEX idx_verdicts_created_at ON verdicts(created_at DESC);

-- Composite indexes for common queries
CREATE INDEX idx_verdicts_user_status ON verdicts(user_id, status);
CREATE INDEX idx_expert_profiles_active_category ON expert_profiles(is_active, category_id);
```

**Partial indexes** for filtered queries:

```sql
-- Only index active experts
CREATE INDEX idx_active_experts ON expert_profiles(category_id) WHERE is_active = true;

-- Only index pending verdicts
CREATE INDEX idx_pending_verdicts ON verdicts(created_at) WHERE status = 'pending';
```

### Data types

| Use Case | Type | Notes |
|----------|------|-------|
| Identifiers | `UUID` | Always |
| Money | `INTEGER` | Store in smallest unit (cents/pence) |
| Timestamps | `TIMESTAMPTZ` | Always with timezone |
| Status/State | `TEXT` with CHECK | Or enum type |
| Email | `CITEXT` | Case-insensitive |
| JSON data | `JSONB` | Not `JSON` — JSONB is faster |
| Booleans | `BOOLEAN` | With NOT NULL DEFAULT |
| Counts | `INTEGER` | With NOT NULL DEFAULT 0 |
| Long text | `TEXT` | No varchar limits needed |
| Short strings | `TEXT` | Postgres handles efficiently |

```sql
-- Money — always in smallest unit
price_cents INTEGER NOT NULL,
currency TEXT NOT NULL DEFAULT 'USD',

-- Status with constraint
status TEXT NOT NULL DEFAULT 'pending'
  CHECK (status IN ('pending', 'in_review', 'complete', 'failed')),

-- Or use an enum type (preferred for frequently-used statuses)
CREATE TYPE verdict_status AS ENUM ('pending', 'in_review', 'complete', 'failed');
status verdict_status NOT NULL DEFAULT 'pending',
```

### Enums vs CHECK constraints vs lookup tables

| Approach | When to use |
|----------|-------------|
| Enum type | Fixed set, rarely changes, used in many tables |
| CHECK constraint | Fixed set, specific to one table |
| Lookup table | Dynamic set, user-manageable, needs metadata |

```sql
-- Enum type (for verdict_status used across tables)
CREATE TYPE verdict_status AS ENUM ('pending', 'in_review', 'complete', 'failed');

-- CHECK constraint (for single table)
priority TEXT CHECK (priority IN ('low', 'medium', 'high', 'urgent'))

-- Lookup table (for categories that admins can edit)
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true
);
```

### Soft deletes

For data that should be recoverable or needs audit trail:

```sql
-- Add to table
deleted_at TIMESTAMPTZ DEFAULT NULL,

-- Partial index for active records
CREATE INDEX idx_verdicts_active ON verdicts(user_id) WHERE deleted_at IS NULL;

-- Query pattern
SELECT * FROM verdicts WHERE deleted_at IS NULL;
```

For simple cases, prefer hard deletes with proper CASCADE rules.

### JSONB columns

Use sparingly. Good for:
- Flexible metadata
- External API responses
- User preferences

Bad for:
- Data you query/filter frequently
- Relationships
- Data with consistent structure

```sql
-- Good use of JSONB
metadata JSONB DEFAULT '{}'::jsonb,
ai_response JSONB,  -- Store raw OpenAI response
user_preferences JSONB DEFAULT '{}'::jsonb,

-- Querying JSONB
SELECT * FROM verdicts WHERE metadata->>'source' = 'mobile';
SELECT * FROM verdicts WHERE metadata @> '{"premium": true}';

-- Index JSONB for queries
CREATE INDEX idx_verdicts_metadata ON verdicts USING GIN (metadata);
```

### Row Level Security (RLS)

**Every table must have RLS enabled.** No exceptions.

```sql
-- Enable RLS
ALTER TABLE verdicts ENABLE ROW LEVEL SECURITY;

-- Users can only see their own verdicts
CREATE POLICY "Users can view own verdicts"
  ON verdicts FOR SELECT
  USING (auth.uid() = user_id);

-- Users can only insert their own verdicts
CREATE POLICY "Users can create own verdicts"
  ON verdicts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can only update their own pending verdicts
CREATE POLICY "Users can update own pending verdicts"
  ON verdicts FOR UPDATE
  USING (auth.uid() = user_id AND status = 'pending');

-- Experts can view verdicts assigned to them
CREATE POLICY "Experts can view assigned verdicts"
  ON verdicts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM verdict_experts
      WHERE verdict_experts.verdict_id = verdicts.id
      AND verdict_experts.expert_id = auth.uid()
    )
  );
```

### RLS patterns

```sql
-- Check user role from profiles table
CREATE POLICY "Admins can view all"
  ON verdicts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Service role bypass (for server-side operations)
CREATE POLICY "Service role bypass"
  ON verdicts FOR ALL
  USING (auth.role() = 'service_role');
```

### Migration best practices

**File naming:**
```
migrations/
  20240115120000_create_verdicts_table.sql
  20240115120001_add_verdict_responses.sql
  20240116090000_add_expert_profiles.sql
  20240120143000_add_synthesis_result_column.sql
```

**Migration structure:**
```sql
-- migrations/20240115120000_create_verdicts_table.sql

-- Up migration
CREATE TABLE verdicts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status verdict_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_verdicts_user_id ON verdicts(user_id);
CREATE INDEX idx_verdicts_status ON verdicts(status);
CREATE INDEX idx_verdicts_created_at ON verdicts(created_at DESC);

-- RLS
ALTER TABLE verdicts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own verdicts"
  ON verdicts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create verdicts"
  ON verdicts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER set_verdicts_updated_at
  BEFORE UPDATE ON verdicts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

**Migration rules:**
- One logical change per migration
- Include indexes and RLS in same migration as table
- Test migrations on a branch database first
- Never modify a migration that's been applied to production
- For breaking changes, create new columns, migrate data, then drop old columns

### Query patterns

**Always select specific columns:**
```typescript
// WRONG — fetches all columns
const { data } = await supabase.from('verdicts').select('*')

// RIGHT — explicit columns
const { data } = await supabase
  .from('verdicts')
  .select('id, title, status, created_at')
```

**Use joins efficiently:**
```typescript
// Fetch verdict with responses and expert profiles
const { data } = await supabase
  .from('verdicts')
  .select(`
    id,
    title,
    status,
    verdict_responses (
      id,
      content,
      expert:expert_profiles (
        id,
        display_name,
        credential
      )
    )
  `)
  .eq('id', verdictId)
  .single()
```

**Pagination:**
```typescript
// Cursor-based (preferred for large datasets)
const { data } = await supabase
  .from('verdicts')
  .select('id, title, created_at')
  .order('created_at', { ascending: false })
  .lt('created_at', cursor)
  .limit(20)

// Offset-based (simpler, fine for small datasets)
const { data } = await supabase
  .from('verdicts')
  .select('id, title', { count: 'exact' })
  .range(0, 19)
```

### Database functions

For complex operations, use Postgres functions:

```sql
-- Function to claim a verdict as an expert
CREATE OR REPLACE FUNCTION claim_verdict(
  p_verdict_id UUID,
  p_expert_id UUID
) RETURNS BOOLEAN AS $$
DECLARE
  v_slot_count INTEGER;
  v_max_slots INTEGER := 5;
BEGIN
  -- Check if slots available
  SELECT COUNT(*) INTO v_slot_count
  FROM verdict_experts
  WHERE verdict_id = p_verdict_id;

  IF v_slot_count >= v_max_slots THEN
    RETURN FALSE;
  END IF;

  -- Claim the slot
  INSERT INTO verdict_experts (verdict_id, expert_id, claimed_at)
  VALUES (p_verdict_id, p_expert_id, NOW())
  ON CONFLICT DO NOTHING;

  RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

Call from application:
```typescript
const { data, error } = await supabase.rpc('claim_verdict', {
  p_verdict_id: verdictId,
  p_expert_id: expertId,
})
```

---

## 5. SECURITY STANDARDS

### Environment variables

```typescript
// WRONG — accessing env vars without validation
const key = process.env.OPENAI_API_KEY

// RIGHT — validate at startup
const EnvSchema = z.object({
  OPENAI_API_KEY: z.string().min(1),
  STRIPE_SECRET_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
})
export const env = EnvSchema.parse(process.env)
```

Never prefix server secrets with `NEXT_PUBLIC_`. Only values safe to expose to browsers get that prefix.

### Input sanitisation

All user-generated content rendered as HTML must be sanitised. Use `DOMPurify` or equivalent. Never use `dangerouslySetInnerHTML` without sanitisation.

### CSRF — App Router handles this for Server Actions, but validate origin for API routes

### Webhook verification — always verify Stripe signatures

```typescript
const event = stripe.webhooks.constructEvent(
  body,
  sig,
  process.env.STRIPE_WEBHOOK_SECRET!
)
```

### Security headers — add to next.config

```javascript
const securityHeaders = [
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]
```

---

## 6. INTERNATIONALISATION (i18n)

This is a global platform. i18n is not optional and must be considered for every feature.

### Rules

- **Never hardcode user-facing strings.** Every string goes through `next-intl`.
- **Never hardcode currency symbols.** Use `Intl.NumberFormat`.
- **Never hardcode date formats.** Use `Intl.DateTimeFormat` with locale.
- **Never assume LTR.** Test layouts work in RTL (Arabic, Hebrew).
- **Never assume name order.** Some locales put family name first.

### Usage pattern

```typescript
// In Server Components
import { getTranslations } from 'next-intl/server'
const t = await getTranslations('VerdictPage')

// In Client Components
import { useTranslations } from 'next-intl'
const t = useTranslations('VerdictPage')

// Usage
<h1>{t('title')}</h1>
```

### Currency formatting

```typescript
export function formatCurrency(amount: number, currency: string, locale: string): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount)
}
```

### Date formatting

```typescript
export function formatDate(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}
```

### Translation file structure

```
messages/
  en.json
  fr.json
  ar.json   ← RTL
  zh.json
  es.json
```

### Pluralisation — use next-intl plural syntax, never manual if/else

```json
{
  "expertCount": "{count, plural, one {# expert} other {# experts}}"
}
```

---

## 7. PRICING SYSTEM

**All prices must come from the pricing config. Never hardcode prices.**

### Location

```
lib/pricing/
  config.ts    ← All pricing tiers, addons, currencies, expert payouts
  utils.ts     ← Formatting and calculation helpers
  hooks.ts     ← React hooks for client components
  index.ts     ← Public exports
```

### Usage in Client Components

```typescript
import { usePricing, useStartingPrice } from '@/lib/pricing'

// Full pricing data
const { currency, tiers, addons, startingPrice, loading } = usePricing()

// Just the starting price for CTAs
const startingPrice = useStartingPrice() // Returns "$59" or "£49" etc.
```

### Usage in Server Components

```typescript
import { getPricingData, getStartingPrice, formatPrice } from '@/lib/pricing'

const pricing = getPricingData('USD')
const startingPrice = getStartingPrice('USD')
```

### Key Principles

- **Prices are regional** — 8 currencies with PPP adjustment (USD, GBP, EUR, CAD, AUD, INR, BRL, MXN)
- **Tiers have tracks** — `consumer` vs `executive` for different market segments
- **Expert payouts are tiered** — Community ($15), Senior ($40), Executive ($150) per verdict
- **Never show `$59` in code** — always use `{pricing.startingPrice}` or `${startingPrice}`

```typescript
// WRONG
<button>Get Your Verdict — From $59</button>

// RIGHT
<button>Get Your Verdict — From {startingPrice}</button>
```

### Adding New Tiers or Changing Prices

1. Update `PRICING_TIERS` in `lib/pricing/config.ts`
2. Update `TIER_PRICES` regional pricing matrix
3. UI will automatically reflect changes

---

## 8. FILE & FOLDER STRUCTURE

```
src/
  app/
    [locale]/           ← All routes wrapped in locale segment
      (auth)/
      (dashboard)/
      api/
  components/
    ui/                 ← Radix + CVA primitive wrappers only
    features/           ← Feature-specific components
    layouts/
    landing/            ← Landing page sections
  lib/
    supabase/           ← Client factories
    redis/              ← Upstash client + rate limiter
    stripe/             ← Stripe client + helpers
    openai/             ← OpenAI client + synthesis logic
    email/              ← Resend templates
    pricing/            ← Pricing configuration and utilities
  hooks/                ← Client-side custom hooks only
  stores/               ← Zustand stores (client state only)
  types/                ← Shared TypeScript types + Supabase generated types
  utils/                ← Pure functions, no side effects
  middleware.ts         ← Auth + i18n routing
messages/               ← next-intl translation files
```

### Naming conventions

- Components: `PascalCase.tsx`
- Utilities/hooks: `camelCase.ts`
- Route handlers: `route.ts` (Next.js convention)
- Types: `PascalCase`, co-located or in `/types`
- Constants: `SCREAMING_SNAKE_CASE`
- Zod schemas: `PascalCaseSchema`

---

## 9. STATE MANAGEMENT

Zustand is for **client-only, UI-level state**. It is not a database cache.

```typescript
// WRONG — storing server data in Zustand
const useVerdictStore = create(() => ({
  verdicts: [] as Verdict[], // fetched from DB
}))

// RIGHT — server data lives in Server Components or React Query
// Zustand handles UI state only
const useUIStore = create(() => ({
  sidebarOpen: false,
  activeModal: null as string | null,
}))
```

Do not mix server state and client state in the same store.

---

## 10. AI SYNTHESIS (SUPREME JUDGE)

This is the core feature. It must be resilient.

### Always use idempotency keys

```typescript
const completion = await openai.chat.completions.create({
  model: 'gpt-4o',
  messages: synthesisMessages,
}, {
  idempotencyKey: `verdict-${verdictId}-synthesis`,
})
```

### Timeouts — set explicit timeouts, never let AI calls hang

```typescript
const controller = new AbortController()
const timeout = setTimeout(() => controller.abort(), 30_000)

try {
  const result = await openai.chat.completions.create(payload, {
    signal: controller.signal,
  })
} finally {
  clearTimeout(timeout)
}
```

### Structured output — always parse AI responses with Zod

Never trust raw AI output shape. Define a schema and validate.

```typescript
const SynthesisResultSchema = z.object({
  verdict: z.enum(['favour_submitter', 'favour_respondent', 'split', 'inconclusive']),
  confidence: z.number().min(0).max(1),
  reasoning: z.string(),
  dissenting_notes: z.string().optional(),
})
```

### Fallback strategy

If OpenAI fails: log to Sentry, set verdict status to `'synthesis_failed'`, trigger retry via queue, notify user via email.

---

## 11. PAYMENTS (STRIPE)

### Webhook-first — never trust client-side success callbacks

Payment state must only update from verified webhook events, never from redirect URL parameters.

### Idempotency on all charge operations

```typescript
await stripe.paymentIntents.create(params, {
  idempotencyKey: `pi-${userId}-${verdictId}`,
})
```

### Multi-currency — Stripe handles this but amounts are always in smallest unit

```typescript
// GBP £13.00 = 1300 pence
// USD $13.00 = 1300 cents
const amount = Math.round(displayAmount * 100)
```

---

## 12. ERROR HANDLING & LOGGING

### Structured logging — always include context

```typescript
import { log } from '@logtail/next'

log.error('Verdict synthesis failed', {
  verdictId,
  userId,
  error: error instanceof Error ? error.message : String(error),
  locale,
})
```

### Sentry — capture unexpected errors with context

```typescript
import * as Sentry from '@sentry/nextjs'

Sentry.captureException(error, {
  extra: { verdictId, userId },
})
```

### User-facing errors — never expose internals

```typescript
// WRONG
return NextResponse.json({ error: error.message }) // may leak DB details

// RIGHT
return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
```

---

## 13. DEAD CODE PREVENTION

- Delete commented-out code. Version control is your history.
- No unused imports — enforce via ESLint (`@typescript-eslint/no-unused-vars`).
- No unused exports — periodically run `ts-prune` or `knip`.
- No duplicate utility functions — check `/utils` before writing a new helper.
- Feature flags over dead branches — if a feature is disabled, use a flag, not commented code.

---

## 14. TESTING STANDARDS

### Unit tests (Vitest) — pure functions and utilities

```typescript
// utils/currency.test.ts
describe('formatCurrency', () => {
  it('formats GBP correctly for en-GB locale', () => {
    expect(formatCurrency(1300, 'GBP', 'en-GB')).toBe('£13.00')
  })
  it('formats USD correctly for ar locale', () => {
    expect(formatCurrency(1300, 'USD', 'ar')).toMatch(/١٣٫٠٠/) // Arabic numerals
  })
})
```

### E2E tests (Playwright) — critical user journeys only

Priority order:

1. Verdict submission flow
2. Expert response flow
3. Payment flow
4. Auth (sign up, sign in, sign out)

### Test i18n paths — always test at least one non-English locale in E2E

---

## 15. PERFORMANCE

- Images: always use `next/image` with explicit width/height
- Fonts: always use `next/font` — never load fonts from CDN in CSS
- Dynamic imports for heavy components (charts, rich text editors)
- Suspense boundaries around async Server Components
- Avoid `useEffect` for data fetching — use Server Components

---

## 16. GIT & COMMITS

### Branch naming

```
feature/<short-description>
fix/<issue-or-description>
refactor/<area>
chore/<task>
```

### Commit messages

Use conventional commits:

```
feat: add expert tier system to pricing config
fix: correct currency detection for Indian users
refactor: extract pricing hooks to separate module
chore: update dependencies
docs: add pricing system documentation
```

### Never commit

- `.env` files (use `.env.example` for templates)
- `node_modules/`
- Generated files that can be recreated
- IDE-specific files (add to global gitignore)

### Before pushing

```bash
pnpm lint        # No lint errors
pnpm typecheck   # No type errors
pnpm test        # All tests pass
```

---

## 17. COMPONENT PATTERNS

### Props interface naming

```typescript
interface VerdictCardProps {
  verdict: Verdict
  onSelect?: (id: string) => void
  className?: string
}
```

### Compound components for complex UI

```typescript
// Usage
<PricingCard>
  <PricingCard.Header>Starter</PricingCard.Header>
  <PricingCard.Price>$59</PricingCard.Price>
  <PricingCard.Features>...</PricingCard.Features>
</PricingCard>
```

### Composition over configuration

```typescript
// WRONG — giant prop object
<Card variant="pricing" size="lg" showBadge badgeText="Popular" ... />

// RIGHT — compose smaller pieces
<Card className="...">
  <Badge>Popular</Badge>
  <CardContent>...</CardContent>
</Card>
```

### Loading states — always handle

```typescript
if (loading) return <Skeleton />
if (error) return <ErrorState error={error} />
return <ActualContent data={data} />
```

---

## 18. ACCESSIBILITY

- All interactive elements must be keyboard accessible
- All images must have alt text (empty string for decorative)
- Form inputs must have associated labels
- Color contrast must meet WCAG AA (4.5:1 for text)
- Focus states must be visible
- Use semantic HTML (`<button>` not `<div onClick>`)
- ARIA labels for icon-only buttons

```typescript
// WRONG
<div onClick={handleSubmit}>Submit</div>

// RIGHT
<button onClick={handleSubmit} type="submit">Submit</button>

// Icon button with label
<button aria-label="Close modal" onClick={onClose}>
  <XIcon className="h-5 w-5" />
</button>
```

---

## 19. KNOWN PAIN POINTS TO WATCH

These are patterns that cause loops and rework — avoid proactively:

| Pain Point | Prevention |
|------------|------------|
| Zustand holding stale server data | Keep Zustand for UI state only |
| `any` creeping in via OpenAI responses | Always parse AI output with Zod |
| Hardcoded English strings | Run i18n audit before every feature sign-off |
| Hardcoded prices like `$59` | Use `lib/pricing` hooks and utils |
| Service role key in client context | Never — use auth helpers |
| API routes without rate limiting | Apply Upstash check before any logic |
| Missing error.tsx on data-fetching routes | Co-locate error.tsx with every page.tsx |
| Stripe payment state from redirect params | Webhook-first, always |
| Database schema changes without migrations | Always use `supabase migration new` |
| Dead code from abandoned experiments | Delete immediately, don't comment out |
| Missing RTL support | Test Arabic/Hebrew layout for every new UI component |
| Committing dates/timelines in copy | Never commit specific dates — things slip |
| Over-engineering simple features | Start minimal, add complexity when needed |

---

## 20. DOCUMENTATION

### Code comments — why, not what

```typescript
// WRONG
// Loop through users
users.forEach(user => ...)

// RIGHT
// Filter to active experts only — inactive ones shouldn't receive new verdicts
const activeExperts = experts.filter(e => e.status === 'active')
```

### README updates

When adding a new system (pricing, auth, etc.), document:
1. Where the code lives
2. How to use it
3. How to extend it

### Type documentation for complex interfaces

```typescript
interface VerdictSubmission {
  /** Unique identifier generated by client for idempotency */
  clientId: string
  /** User-provided title, 10-500 chars */
  title: string
  /** ISO 639-1 locale code for response language */
  locale: string
}
```

---

## 21. DEPENDENCY MANAGEMENT

### Adding dependencies

Before adding a new package:
1. Check if the functionality exists in the current stack
2. Check bundle size impact (`bundlephobia.com`)
3. Check maintenance status (recent commits, open issues)
4. Prefer packages with TypeScript support

### Updating dependencies

```bash
pnpm outdated           # Check for updates
pnpm update             # Update within semver ranges
pnpm update --latest    # Update to latest (careful!)
```

### Lock file

Always commit `pnpm-lock.yaml`. Never delete it to "fix" issues.

---

## QUICK REFERENCE

### Common imports

```typescript
// Pricing
import { usePricing, useStartingPrice, formatPrice } from '@/lib/pricing'

// Supabase
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'

// Validation
import { z } from 'zod'

// UI
import { cn } from '@/lib/utils'

// i18n
import { useTranslations } from 'next-intl'
import { getTranslations } from 'next-intl/server'
```

### File templates

New API route:
```typescript
// app/api/[resource]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { ratelimit } from '@/lib/redis'
import { z } from 'zod'

const RequestSchema = z.object({
  // Define schema
})

export async function POST(req: NextRequest) {
  // 1. Rate limit
  // 2. Auth
  // 3. Validate
  // 4. Business logic
  // 5. Return response
}
```

New page:
```typescript
// app/[locale]/(dashboard)/[resource]/page.tsx
import { getTranslations } from 'next-intl/server'

export default async function ResourcePage() {
  const t = await getTranslations('ResourcePage')
  // Fetch data
  // Return JSX
}
```
