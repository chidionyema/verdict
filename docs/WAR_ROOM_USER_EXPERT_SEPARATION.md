# War Room: User/Expert Journey Separation

> **Status**: ACTIVE DISCUSSION
> **Stakeholders**: UX, Design, Engineering
> **Priority**: Critical — affects entire product architecture

---

## The Problem Statement

**The platform currently assumes a person can be both a Requester (seeking verdicts) and an Expert (providing verdicts). This assumption is fundamentally flawed and creates confusion at every level.**

### Why This Is Broken

| Issue | Impact |
|-------|--------|
| **Identity confusion** | "Am I here to get help or give help?" Users don't know which mode they're in |
| **Dashboard chaos** | Single dashboard tries to serve two completely different jobs-to-be-done |
| **Onboarding friction** | New users face decisions before they understand the product |
| **Trust erosion** | Can someone judge their own submissions? The model doesn't prevent this clearly |
| **Navigation complexity** | Multiple paths to similar destinations; unclear where to go |
| **Marketing confusion** | Landing page serves two audiences with different motivations |
| **Conversion leakage** | Experts trying to become users (or vice versa) hit unnecessary friction |

### Current Architecture (The Mess)

```
profiles table
├── is_judge (BOOLEAN) ← Legacy flag
├── is_expert (BOOLEAN) ← Another flag
├── expert_tier (ENUM) ← Yet another indicator
└── Same user, multiple conflicting states

Routes (Transitional Chaos)
├── /dashboard ← Unified tabs for both roles
├── /judge ← Old separate judge dashboard (STILL EXISTS)
├── /judge/qualify ← Onboarding path
├── /my-requests ← Requester view
└── Two systems running simultaneously
```

**The core problem: We're treating "Requester" and "Expert" as features of a user, not as distinct user types with distinct journeys.**

---

## User Personas (They Are Different People)

### Persona A: The Requester (Seeker)

**Who they are:**
- Someone facing a high-stakes decision
- Emotionally invested in the outcome
- Willing to pay for clarity
- Wants to feel heard and understood

**Their job-to-be-done:**
- Submit my dilemma
- Get expert perspectives
- Make a confident decision
- Move on with my life

**Their mental model:**
- "I have a problem → I need experts → I pay → I get answers"
- They don't care about the expert side of the platform
- They want simplicity, speed, and trust

**Key metrics:**
- Time to first submission
- Conversion rate (visitor → paying customer)
- Satisfaction with verdicts
- Repeat usage

### Persona B: The Expert (Judge)

**Who they are:**
- Professional with domain expertise
- Looking for flexible income
- Enjoys giving advice
- Values recognition and status

**Their job-to-be-done:**
- Find relevant requests to respond to
- Provide thoughtful verdicts
- Earn money consistently
- Build reputation over time

**Their mental model:**
- "I have expertise → I find cases → I write verdicts → I get paid"
- They don't care about submitting their own dilemmas
- They want volume, fair pay, and recognition

**Key metrics:**
- Time to first verdict
- Verdicts per week
- Earnings per month
- Quality scores
- Retention rate

### The Rare Overlap

Yes, some experts might also have dilemmas. Yes, some requesters might want to become experts. But this is the **exception, not the rule**.

**Designing for the exception creates a confusing experience for everyone.**

---

## The Options

### Option A: Complete Separation (Recommended)

**Two distinct products, one brand.**

```
askverdict.com
├── Landing page: "Get Expert Verdicts"
├── /submit - Submit flow
├── /dashboard - Your requests & results
├── /account - Profile & billing
└── Single purpose: Get verdicts

experts.askverdict.com (or askverdict.com/experts)
├── Landing page: "Become an AskVerdict Expert"
├── /apply - Application flow
├── /dashboard - Queue, earnings, performance
├── /account - Profile & payouts
└── Single purpose: Provide verdicts
```

**Pros:**
- Crystal clear for both personas
- Each experience is optimized for its user
- Marketing becomes focused
- Onboarding is straightforward
- Easier to A/B test and iterate
- Can evolve independently

**Cons:**
- More infrastructure (subdomain or route split)
- Two dashboards to maintain
- Cross-linking if someone wants both roles

**Implementation:**
- Shared auth (same Supabase users table)
- Separate route groups in Next.js
- Shared components library
- Role-specific layouts and navigation

---

### Option B: Role-First Selection

**Single app, but users declare their primary role upfront.**

```
askverdict.com
├── Landing: "I want to..." [Get Verdicts] [Give Verdicts]
├── Selection persisted to profile
├── Dashboard tailored to primary role
├── Role switch buried in settings
└── Context is always clear
```

**Pros:**
- Single codebase, simpler
- Still clear user journey
- Easier for edge case of both roles

**Cons:**
- Selection step adds friction
- "What if I want both?" question immediately
- Still mixing concerns in codebase
- Harder to optimize either experience

---

### Option C: Context-Aware Single Dashboard (Current Direction)

**What we have now, but "fixed."**

```
/dashboard
├── Tabs: [My Requests] [Expert Mode]
├── Role detected automatically
├── Seamless switching
└── "Best of both worlds"
```

**Pros:**
- Already partially built
- No architecture change needed

**Cons:**
- Fundamentally flawed assumption
- Always feels like compromise
- Neither persona feels "at home"
- Onboarding remains confusing
- Dashboard tries to do too much
- **This is what we're trying to escape**

---

## Recommendation: Option A — Complete Separation

### Why This Wins

1. **Clarity over flexibility**: Most users are one or the other, not both
2. **Focused conversion funnels**: Each landing page speaks to one motivation
3. **Simpler onboarding**: Expert onboarding is rigorous; requester onboarding is fast
4. **Better metrics**: Can measure each funnel independently
5. **Easier marketing**: "Get verdicts" vs "Earn giving verdicts" — different campaigns
6. **Trust signal**: Experts feel like they're joining a professional network, not a consumer app
7. **Scalable**: Each product can evolve based on its own user feedback

### The "Both" Case — The Uber Model

**Can an Uber driver book a ride? Yes. They open the rider app.**

This is our answer. It's not a special case — it's the obvious behavior:

| Scenario | What Happens |
|----------|--------------|
| Expert wants to submit a request | They go to `askverdict.com`, sign in, submit. Done. |
| Requester wants to become an expert | They go to `askverdict.com/experts`, apply. Done. |
| User has both | Two separate experiences, same login credentials |

**No "mode switching." No unified dashboard. No tabs. No confusion.**

Same identity (email, auth). Separate products. Just like Uber, Lyft, DoorDash — the driver/dasher app and the customer app are completely separate, but your account works for both.

**Implementation:**
- Shared `profiles` table for identity
- `expert_profiles` table for expert-specific data
- Auth session works everywhere
- No role flags on the user — just check if `expert_profiles` row exists
- Subtle cross-link in account settings: "You're also an AskVerdict Expert →"

---

## Implementation Plan

### Phase 1: Architecture Decision (This Week)
- [ ] Align UX, Design, Engineering on Option A
- [ ] Define URL structure (subdomain vs route split)
- [ ] Audit current code for entanglement
- [ ] Identify shared vs separate components

### Phase 2: Expert Experience Isolation (Week 1-2)
- [ ] Create `/experts` route group (or subdomain)
- [ ] Move all judge/expert routes under new group
- [ ] Create dedicated expert layout and navigation
- [ ] Isolate expert dashboard from unified dashboard
- [ ] Expert-specific landing page at `/experts` or `experts.askverdict.com`

### Phase 3: Requester Experience Cleanup (Week 2-3)
- [ ] Remove expert/judge elements from main app
- [ ] Simplify requester dashboard (requests + results only)
- [ ] Streamline requester navigation
- [ ] Focus landing page purely on "get verdicts"

### Phase 4: Expert Onboarding Excellence (Week 3-4)
- [ ] Redesign expert application flow
- [ ] Clear tier progression visualization
- [ ] Professional onboarding experience
- [ ] Verification as a journey, not a blocker

### Phase 5: Cross-Linking & Edge Cases (Week 4-5)
- [ ] "Become an Expert" link for requesters (leads to expert app)
- [ ] "Have a dilemma?" link for experts (leads to main app)
- [ ] Unified account settings with role sections
- [ ] Single billing/profile backend, separate UIs

---

## Technical Considerations

### URL Structure Options

**Option 1: Subdomain**
```
askverdict.com          → Requester app
experts.askverdict.com  → Expert app
```
- Clearest separation
- Separate Next.js apps or single app with middleware routing
- Slightly more infrastructure

**Option 2: Route Prefix**
```
askverdict.com/*        → Requester app
askverdict.com/experts/* → Expert app
```
- Single Next.js app
- Route groups: `(requester)` and `(experts)`
- Easier to implement, slightly less clear URLs

**Recommendation: Route Prefix** for MVP, can migrate to subdomain later if needed.

### Database Changes

**Current (Confusing):**
```sql
profiles
├── is_judge BOOLEAN
├── is_expert BOOLEAN
├── expert_tier ENUM
└── Overlapping, unclear
```

**Proposed (Clean):**
```sql
profiles
├── id, email, name, avatar (shared identity)
└── No role flags here

requester_profiles (optional, if requester-specific data needed)
├── user_id REFERENCES profiles(id)
└── Requester-specific preferences

expert_profiles (already exists, expand it)
├── user_id REFERENCES profiles(id)
├── status ENUM ('applying', 'active', 'suspended', 'inactive')
├── tier ENUM ('community', 'senior', 'executive')
├── All expert-specific data
└── Clear: if row exists AND status = 'active', they're an expert
```

**Role Check:**
```typescript
// Is user an expert?
const isExpert = await supabase
  .from('expert_profiles')
  .select('status')
  .eq('user_id', userId)
  .eq('status', 'active')
  .single()

// Simple, clear, no ambiguity
```

### Navigation Structure

**Requester App:**
```
Header: [Logo] [How It Works] [Pricing] [My Requests] [Account]

/                   → Landing (get verdicts)
/submit             → Submit flow
/dashboard          → My requests list
/requests/[id]      → Request detail + verdicts
/pricing            → Pricing tiers
/account            → Profile, billing, settings
```

**Expert App:**
```
Header: [Logo] [Queue] [Earnings] [Performance] [Account]

/experts                → Landing (become an expert)
/experts/apply          → Application flow
/experts/dashboard      → Queue + quick stats
/experts/queue          → Full request queue
/experts/verdict/[id]   → Write verdict
/experts/earnings       → Payout history
/experts/performance    → Quality metrics, tier
/experts/account        → Profile, payout settings
```

### Shared Components

Keep in `/components/shared/`:
- UI primitives (Button, Card, Input, etc.)
- Auth components (SignIn, SignUp)
- Account settings (PasswordChange, EmailVerification)
- Legal pages (Terms, Privacy)

Separate in `/components/requester/` and `/components/expert/`:
- Dashboards
- Navigation
- Onboarding flows
- Feature-specific UI

---

## Success Metrics

### Before/After Comparison

| Metric | Current (Estimate) | Target (6 months) |
|--------|-------------------|-------------------|
| Requester time to first submission | 8+ minutes | < 3 minutes |
| Requester conversion (visitor → submit) | ~2% | > 5% |
| Expert time to first verdict | 20+ minutes | < 10 minutes |
| Expert week-1 retention | ~30% | > 60% |
| Support tickets re: "where do I go" | Many | Near zero |
| NPS (Requesters) | Unknown | > 50 |
| NPS (Experts) | Unknown | > 40 |

### Leading Indicators

**Requester Side:**
- Reduced bounce rate on landing page
- Higher submit form completion rate
- Fewer abandoned submissions
- Faster time to payment

**Expert Side:**
- Higher application completion rate
- Faster time to first verdict
- More verdicts per expert per week
- Higher tier progression rate

---

## Open Questions for Discussion

1. **URL structure**: Subdomain or route prefix?
2. **Expert landing page**: Part of main marketing site or separate?
3. ~~**Account linking**: How do we handle the rare "I want both" case?~~ **RESOLVED: Uber model. Same auth, separate apps. No special handling.**
4. **Migration**: How do we transition existing users who have both roles? (Answer: They just have access to both apps. No migration needed — just stop showing the unified dashboard.)
5. **Branding**: Same look/feel or subtly different for expert app?
6. **Mobile**: Separate app considerations or responsive web only?

---

## Appendix: Current Code Locations

**To Isolate (Expert):**
```
/app/judge/*                    → Move to /app/experts/*
/components/judge/*             → Move to /components/expert/*
/lib/judge/*                    → Move to /lib/expert/*
/api/judge/*                    → Move to /api/experts/*
```

**To Clean Up (Requester):**
```
/app/dashboard/page.tsx         → Remove expert tabs
/components/dashboard/*         → Remove RoleAwareTabs, expert sections
```

**To Keep Shared:**
```
/lib/supabase/*
/lib/pricing/*
/lib/stripe/*
/components/ui/*
/components/auth/*
```

---

## Decision Log

| Date | Decision | Rationale | Owner |
|------|----------|-----------|-------|
| 2026-03-28 | **Uber model for dual-role users** | Same auth, separate apps. No mode switching, no special handling. Expert submits request → goes to requester app. | — |
| TBD | Architecture approach (Option A confirmed?) | | |
| TBD | URL structure | | |
| TBD | Migration strategy | | |

---

## Next Steps

1. **Review this document** — All stakeholders
2. **War room session** — Align on Option A or discuss alternatives
3. **Technical spike** — Validate route separation approach (2 days)
4. **Design sprint** — Expert landing page + onboarding wireframes (1 week)
5. **Implementation kickoff** — Phase 1 tasks assigned

---

*This document is a living artifact. Update as decisions are made.*
