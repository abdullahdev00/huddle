# Huddle — Engineering Rules

These rules are non-negotiable. Every screen, component, and query in this codebase must
follow them. Goal: this should feel like a senior engineer built it — not AI-generated
boilerplate.

---

## 1. Zero Hardcoded Values

**Nothing** — color, spacing, radius, font size, shadow, animation duration, icon size —
is ever written as a raw value inline in a component. Everything comes from a single
design token source. Change one token → entire app updates everywhere automatically.

### 1.1 Token Structure
```
/theme
  tokens.ts       → raw values (spacing scale, radii, font sizes, durations)
  colors.light.ts → light mode palette
  colors.dark.ts  → dark mode palette
  ThemeProvider.tsx → context provider, exposes useTheme() hook
  typography.ts   → font family, weight, line-height scale
```

### 1.2 Example (what "dynamic" actually means)
```ts
// tokens.ts
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
export const radius = { sm: 8, md: 12, lg: 16, full: 999 };
export const duration = { fast: 150, base: 250, slow: 400 };

// colors.light.ts / colors.dark.ts — same keys, different values
export const colors = {
  bg: '#FFFFFF',
  surface: '#F5F5F7',
  textPrimary: '#111111',
  textSecondary: '#6B6B6B',
  accent: '#FF5A36',       // brand color — change once here, updates app-wide
  border: '#E5E5EA',
};
```

Every component pulls from `useTheme()`:
```tsx
const { colors, spacing, radius } = useTheme();
<View style={{ padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.surface }} />
```

**Never** `padding: 16` directly in a component. **Never** `#FF5A36` typed inline anywhere
outside the token file. If a value repeats twice in the codebase without coming from
tokens, that's a bug to fix.

### 1.3 Dark Mode / Light Mode
- System-driven by default (`useColorScheme()`), with manual override toggle in Profile
- Every screen must be tested in both modes before considered done
- No screen-specific color overrides — if a screen needs a new color, it goes in the token
  file for both light and dark, not hardcoded in that screen

---

## 2. Zero Hardcoded Queries

No Firestore query is ever written ad-hoc inline scattered across screens. All queries go
through a **query builder / data-access layer** — one place per collection.

```
/data
  eventsRepository.ts     → all event queries live here (getEvents, getEventsByCity, etc.)
  usersRepository.ts
  organizersRepository.ts
```

Rules:
- Screens/components never call `firestore().collection(...)` directly
- Filters (category, city, date range) are passed as **parameters** into repository
  functions — never separate hardcoded query functions per filter combination
- Example: one `getEvents({ category, city, dateRange })` function, not
  `getHackathonEvents()`, `getKarachiEvents()`, `getThisWeekEvents()` as separate hardcoded
  functions
- Category list itself (All, Hackathon, Events, Gathering, Workshop, Meetup...) lives in a
  config file (`/config/categories.ts`), not typed as strings scattered across components —
  so adding a new category is a one-line change, not a hunt across the codebase

---

## 3. Feel — No "AI Slop" UI

- No generic centered-card-with-shadow layouts copy-pasted everywhere. Each screen should
  have intentional layout choices (asymmetry where it makes sense, varied card sizes on
  Home feed like a real social app, not a uniform grid)
- No default React Navigation header styling — always customized
- No placeholder-feeling icon sets — use one consistent icon family (Phosphor Icons or SF
  Symbols + Material Symbols mapping), never mixed icon styles
- Micro-interactions everywhere: button press scale (0.96), haptic feedback on key actions
  (RSVP, like, submit), pull-to-refresh with custom spinner, skeleton loaders (never blank
  white screen or a spinner-in-center-of-void)
- Empty states are designed, not "No data found" text

---

## 4. Speed — No Lag, Ever

This is the #1 complaint about non-native-feeling apps. Rules:

- **Optimistic UI**: every tap that changes state (RSVP, save event, like) updates the UI
  **instantly**, before the network call resolves. Roll back only if the call fails.
- Use `FlashList` (Shopify) instead of `FlatList` for all lists — much better recycling
  performance, especially on Home feed and event lists
- All animations use `react-native-reanimated` (native driver) — never JS-thread-driven
  animation, never `Animated` API without `useNativeDriver: true`
- Images: always through a caching image component (`expo-image`, not raw `Image`) with
  placeholder blurhash — no layout shift, no flash of blank space
- Navigation transitions must be native-stack (`@react-navigation/native-stack` or Expo
  Router's default), never JS-based custom transitions unless intentionally designed
- Firestore listeners scoped tightly (pagination, limit queries) — never fetch entire
  collections client-side
- Target: every tap → visible feedback within 16ms (one frame), any network-dependent
  update settles within 300ms perceived (via optimistic UI + skeleton)

---

## 5. Code Architecture

```
/app                → Expo Router screens (file-based routing)
/components
  /ui                → primitive reusable components (Button, Card, Chip, Avatar, Sheet)
  /features           → feature-specific composed components (EventCard, FilterBar, MapPin)
/theme                → design tokens (see section 1)
/data                 → repositories / query layer (see section 2)
/hooks                → shared hooks (useAuth, useEvents, useTheme)
/config                → category lists, constants, feature flags
```

- No component file over ~200 lines — split into smaller composable pieces
- No business logic inside JSX components — logic lives in hooks or repository layer
- No duplicated component logic — if a pattern (card, button, chip) is used more than
  once, it's a shared `/components/ui` component with props, not copy-pasted

---

## 6. Auth

- Email/Password (Firebase Auth) + "Continue with Google" — these two only for now
- Auth screens follow the same token system, no hardcoded styling exceptions
- Form validation errors are inline, real-time (not just on submit), styled per theme

---

## 8. Security

Security is not optional or "phase 2" — it's built in from day one.

### 8.1 Firebase Security Rules
- **Firestore rules** written per collection, deny-by-default (`allow read, write: if false;`
  as base, then explicit grants)
- Users can only write their own `users/{userId}` doc — never someone else's
- Only `role == organizer && verified == true` can create events; only the event's own
  `organizerId` can edit/delete it
- Only `role == admin` can change an event's `status` field (approve/reject) — enforced at
  rules level, not just hidden in UI (hiding a button is not security)
- Public reads limited to `status == 'approved'` events — pending/rejected events not
  readable by regular users
- Test all rules with Firebase Emulator Suite before every deploy, not just in production

### 8.2 Auth Security
- Firebase Auth handles password hashing/storage — never build custom auth or store
  passwords ourselves
- Email verification required before organizer role activation
- Rate-limit login attempts (Firebase Auth has this built in — don't disable it)
- Sensitive actions (delete account, change email) require re-authentication
  (`reauthenticateWithCredential`), not just being logged in

### 8.3 API Keys & Secrets
- Firebase client config keys are safe to ship in-app (they're not secret — security comes
  from Firestore Rules, not hiding the key)
- **Never** ship server-side secrets (SendGrid/Resend API key, Mapbox secret token, admin
  SDK credentials) inside the mobile app bundle — these live only in Cloud Functions
  environment config
- Mapbox: use a **public token restricted by URL/bundle ID** in the app; any secret token
  (for style uploads etc.) stays server-side only

### 8.4 Input Validation
- All user input (event descriptions, titles, profile fields) validated **both** client-side
  (fast feedback) and server-side (Cloud Functions/Firestore rules — client validation can
  always be bypassed by a malicious actor calling the API directly)
- Sanitize any user-generated text rendered back to other users (prevent injection into
  rendered content, e.g. no raw HTML rendering of event descriptions)
- File uploads (event banners, verification docs): validate file type + size limits both
  client and Storage Security Rules side, scan for reasonable dimensions before upload

### 8.5 Privacy
- Verification documents (CNIC, etc.) stored in a Storage path only admin can read — never
  publicly accessible URLs
- Personal data (phone/email) never exposed in public event/organizer listings — only
  what the user explicitly opts to show
- Location data: only store what's needed for map display; don't track/log user's live
  location unless a feature explicitly needs it and user has consented

### 8.6 Admin Dashboard (Web)
- Admin web dashboard behind Firebase Auth + custom claims check (`role == admin`) — never
  rely on a hidden URL as the only protection
- All admin actions logged (who approved/rejected what, when) — basic audit trail collection

---

## 9. Definition of Done (per screen)

A screen is not done until:
- [ ] Zero hardcoded colors/spacing/sizes — all from theme tokens
- [ ] Works in both dark and light mode
- [ ] All data fetching goes through the repository layer, no inline queries
- [ ] Loading state has a skeleton (not spinner-in-void)
- [ ] Empty state is designed
- [ ] Every interactive element has press feedback (scale/opacity/haptic)
- [ ] Tested on both iOS and Android for native feel parity
- [ ] Firestore rules tested for this screen's read/write paths (Section 8.1)
- [ ] All inputs validated server-side, not just client-side
