# Technical Spec: User/Expert Route Separation

> **Status**: IMPLEMENTING
> **Author**: Engineering
> **Date**: 2026-03-28

---

## Overview

Restructure the Next.js app from a flat route structure into two distinct route groups with separate layouts and navigation, following the Uber model: same auth, separate experiences.

---

## Current State

```
/app (FLAT - 52 top-level directories)
├── layout.tsx              ← Single root layout with UnifiedNavigation
├── dashboard/              ← Tries to serve both roles
├── submit/                 ← Requester flow
├── my-requests/            ← Requester flow
├── requests/[id]/          ← Requester flow
├── judge/                  ← Expert flow (15 subdirs)
│   ├── qualify/
│   ├── earnings/
│   ├── performance/
│   ├── verify/
│   └── ...
├── auth/                   ← Shared
├── account/                ← Shared
├── api/                    ← 35 API routes
└── [45+ other routes]
```

**Problems:**
- Single `UnifiedNavigation` tries to adapt to both roles
- Single `dashboard/` with tabs for both roles
- No clear separation of concerns
- Confusing user experience

---

## Target State

```
/app
├── layout.tsx                    ← Minimal: providers only, no nav
│
├── (requester)/                  ← REQUESTER EXPERIENCE
│   ├── layout.tsx                ← RequesterLayout with RequesterNav
│   ├── page.tsx                  ← Landing page (/)
│   ├── submit/                   ← /submit
│   ├── dashboard/                ← /dashboard (requester only)
│   ├── requests/[id]/            ← /requests/[id]
│   ├── pricing/                  ← /pricing
│   └── help/                     ← /help
│
├── (experts)/                    ← EXPERT EXPERIENCE
│   ├── layout.tsx                ← ExpertLayout with ExpertNav
│   ├── page.tsx                  ← Expert landing (/experts)
│   ├── apply/                    ← /experts/apply
│   ├── dashboard/                ← /experts/dashboard
│   ├── queue/                    ← /experts/queue
│   ├── verdict/[id]/             ← /experts/verdict/[id]
│   ├── earnings/                 ← /experts/earnings
│   └── performance/              ← /experts/performance
│
├── (shared)/                     ← SHARED (no layout, inherits root)
│   ├── auth/                     ← /auth/*
│   ├── account/                  ← /account
│   └── legal/                    ← /legal/*
│
└── api/                          ← API routes (unchanged)
```

---

## URL Mapping

### Requester URLs (unchanged)
| Current | New | Notes |
|---------|-----|-------|
| `/` | `/` | Landing page |
| `/submit` | `/submit` | Submit flow |
| `/dashboard` | `/dashboard` | Requester dashboard only |
| `/my-requests` | `/dashboard` | Merged into dashboard |
| `/requests/[id]` | `/requests/[id]` | View request |
| `/pricing` | `/pricing` | Pricing page |
| `/credits` | `/credits` | Credits/billing |

### Expert URLs (changed - add /experts prefix)
| Current | New | Notes |
|---------|-----|-------|
| `/judge` | `/experts` | Expert landing/dashboard |
| `/judge/qualify` | `/experts/apply` | Renamed for clarity |
| `/judge/requests/[id]` | `/experts/verdict/[id]` | Write verdict |
| `/judge/earnings` | `/experts/earnings` | Earnings |
| `/judge/performance` | `/experts/performance` | Stats |
| `/judge/verify` | `/experts/verify` | Verification |
| `/judge/history` | `/experts/history` | Verdict history |
| `/become-a-judge` | `/experts` | Redirect to expert landing |

### Shared URLs (unchanged)
| URL | Notes |
|-----|-------|
| `/auth/*` | Login, signup, etc. |
| `/account` | Account settings |
| `/legal/*` | Terms, privacy |

---

## Component Architecture

### Root Layout (Minimal)
```typescript
// app/layout.tsx
export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
```
- No navigation
- Only global providers (auth, analytics, theme)
- Each route group handles its own nav

### Requester Layout
```typescript
// app/(requester)/layout.tsx
export default function RequesterLayout({ children }) {
  return (
    <>
      <RequesterNavigation />
      <main>{children}</main>
      <Footer />
    </>
  )
}
```

### Expert Layout
```typescript
// app/(experts)/layout.tsx
export default function ExpertLayout({ children }) {
  return (
    <>
      <ExpertNavigation />
      <main>{children}</main>
      <ExpertFooter />
    </>
  )
}
```

### Shared Layout (Optional)
```typescript
// app/(shared)/layout.tsx
export default function SharedLayout({ children }) {
  return (
    <>
      <MinimalNavigation /> {/* Just logo + sign in/out */}
      <main>{children}</main>
    </>
  )
}
```

---

## Navigation Components

### RequesterNavigation
```typescript
// components/navigation/RequesterNavigation.tsx

Desktop:
[Logo] [How It Works] [Pricing] [Dashboard*] [Account*] [Get Verdict →]

Mobile Bottom:
[Home] [Submit] [Requests] [Account]

* Only shown when authenticated
```

### ExpertNavigation
```typescript
// components/navigation/ExpertNavigation.tsx

Desktop:
[Logo] [Queue] [Earnings] [Performance] [Account] [Tier Badge]

Mobile Bottom:
[Queue] [Write] [Earnings] [Stats] [Account]

Always shows earnings summary in header
```

### Cross-Links (Subtle)
```typescript
// In RequesterNavigation (footer or account dropdown)
"Want to earn as an expert? →" // Links to /experts

// In ExpertNavigation (footer or account dropdown)
"Need expert advice yourself? →" // Links to /
```

---

## Database Changes

### Remove from `profiles` table:
```sql
-- These become derived from expert_profiles existence
ALTER TABLE profiles DROP COLUMN IF EXISTS is_judge;
ALTER TABLE profiles DROP COLUMN IF EXISTS is_expert;
```

### Keep `expert_profiles` as source of truth:
```sql
-- User is an expert if:
SELECT EXISTS (
  SELECT 1 FROM expert_profiles
  WHERE user_id = $1
  AND status = 'active'
);
```

### Add status to expert_profiles if not exists:
```sql
ALTER TABLE expert_profiles
ADD COLUMN IF NOT EXISTS status TEXT
DEFAULT 'pending'
CHECK (status IN ('pending', 'active', 'suspended', 'inactive'));
```

---

## Implementation Phases

### Phase 1: Create Route Groups (No Breaking Changes)
1. Create `(requester)`, `(experts)`, `(shared)` directories
2. Create layout.tsx for each group
3. Create placeholder navigation components
4. Move files into groups (URLs unchanged initially)

### Phase 2: Expert Route Migration
1. Move `/judge/*` to `/(experts)/`
2. Update URLs from `/judge/*` to `/experts/*`
3. Add redirects from old URLs
4. Update all internal links

### Phase 3: Requester Route Cleanup
1. Move requester routes to `/(requester)/`
2. Remove expert tabs from dashboard
3. Simplify RequesterNavigation
4. Remove RoleAwareTabs, role detection logic

### Phase 4: Navigation Separation
1. Build ExpertNavigation component
2. Build RequesterNavigation component
3. Remove UnifiedNavigation
4. Update mobile navigation for each context

### Phase 5: Polish & Redirects
1. Add 301 redirects for old URLs
2. Update external links (emails, marketing)
3. Remove deprecated components
4. Clean up unused code

---

## Files to Create

```
components/
├── navigation/
│   ├── RequesterNavigation.tsx    ← NEW
│   ├── ExpertNavigation.tsx       ← NEW
│   ├── MinimalNavigation.tsx      ← NEW
│   └── UnifiedNavigation.tsx      ← DEPRECATE
│
├── layouts/
│   ├── RequesterLayout.tsx        ← NEW
│   ├── ExpertLayout.tsx           ← NEW
│   └── SharedLayout.tsx           ← NEW

app/
├── (requester)/
│   ├── layout.tsx                 ← NEW
│   └── [moved routes]
│
├── (experts)/
│   ├── layout.tsx                 ← NEW
│   ├── page.tsx                   ← NEW (expert landing)
│   └── [moved from /judge]
│
├── (shared)/
│   ├── layout.tsx                 ← NEW
│   └── [auth, account, legal]
```

## Files to Delete (Eventually)

```
components/
├── navigation/UnifiedNavigation.tsx
├── dashboard/RoleAwareTabs.tsx
├── dashboard/UnifiedDashboard.tsx (if role-specific)

hooks/
├── useRoleDetection.ts

lib/
├── judge/unified-*.ts (if any)
```

---

## Redirects Configuration

```typescript
// next.config.js
async redirects() {
  return [
    // Judge → Experts redirects
    { source: '/judge', destination: '/experts', permanent: true },
    { source: '/judge/qualify', destination: '/experts/apply', permanent: true },
    { source: '/judge/earnings', destination: '/experts/earnings', permanent: true },
    { source: '/judge/performance', destination: '/experts/performance', permanent: true },
    { source: '/judge/requests/:id', destination: '/experts/verdict/:id', permanent: true },
    { source: '/judge/:path*', destination: '/experts/:path*', permanent: true },

    // Legacy redirects
    { source: '/become-a-judge', destination: '/experts', permanent: true },
    { source: '/my-requests', destination: '/dashboard', permanent: true },
  ]
}
```

---

## Testing Checklist

### Requester Flow
- [ ] Can visit landing page without auth
- [ ] Can sign up and submit request
- [ ] Dashboard shows only their requests
- [ ] No expert/judge UI visible
- [ ] Can view verdicts on their requests
- [ ] Navigation is simple and clear

### Expert Flow
- [ ] Can visit /experts landing without auth
- [ ] Can apply to become expert
- [ ] Dashboard shows queue, earnings, stats
- [ ] Can claim and write verdicts
- [ ] Can view earnings and request payout
- [ ] Navigation is expert-focused

### Cross-Flow
- [ ] Same login works for both
- [ ] Expert can visit / and submit request
- [ ] Requester can visit /experts and apply
- [ ] No "mode switching" confusion
- [ ] Account settings accessible from both

### Redirects
- [ ] /judge → /experts
- [ ] /judge/earnings → /experts/earnings
- [ ] All old URLs redirect correctly
- [ ] No 404s on existing bookmarks

---

## Rollout Strategy

1. **Deploy route groups** with both old and new routes working
2. **Monitor for errors** for 24 hours
3. **Enable redirects** from old to new URLs
4. **Remove old routes** after 1 week
5. **Clean up deprecated code** after 2 weeks

---

## Success Metrics

| Metric | Before | Target |
|--------|--------|--------|
| Expert onboarding completion | ~30% | >60% |
| Requester time to submit | ~8 min | <3 min |
| Support tickets (navigation confusion) | Many | ~0 |
| Expert NPS | Unknown | >40 |
| Requester NPS | Unknown | >50 |
