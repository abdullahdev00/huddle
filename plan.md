# Huddle — Full Plan

**Project name: Huddle**

## 1. Core Idea
Ek mobile app (iOS + Android, native feel) jahan Pakistan ki tech events (hackathons, meetups,
workshops, gatherings) discover ho sakein — map + list view, social-feed jaisa fun/engaging UI
(Instagram/BeReal jaisi energy, na ke boring corporate listing app). Verified organizers events
post karein, admin approve kare.

**Design philosophy:** Poora app ek design-token system pe chalega — koi color, spacing, size,
radius kahin bhi hardcoded nahi hoga. Ek jagah token change karo, poori app update ho jayegi.
Full engineering standards **rules.md** mein defined hain (zero hardcoded values, zero
hardcoded queries, native-speed interactions, no "AI-made" generic feel) — har screen usi ke
against build/review hogi.

**Platform approach:** Ek hi React Native (Expo, latest SDK) codebase, lekin UI dono platforms
pe truly native feel de — iOS pe glass/liquid style (iOS 18+ Liquid Glass blur, SF Symbols,
native sheets), Android pe Material 3 (dynamic color, elevation, ripple). Dark mode + Light
mode dono se din 1 se supported, system-driven by default with manual toggle.

**Feel target:** WhatsApp/Instagram jaisi snappiness — button dabao to turant react ho (lag
nahi), optimistic UI updates, smooth native animations. Koi bhi hissa generic ya "AI ne
banaya" jaisa nahi lagna chahiye — see rules.md Section 3 & 4 for exact standards.

---

## 2. App Structure (User Roles)

| Role | Access |
|---|---|
| **Attendee** | Browse/search events, RSVP, join community chat, notifications |
| **Organizer** | Create/manage events, view analytics, moderate own community chat |
| **Admin** | Approve organizers/events, global moderation, reports, analytics dashboard |

---

## 3. Screens & Native UI Details

### 3.0 Navigation Structure
- **Bottom tab bar** (WhatsApp-style — always visible, 3-4 tabs max, icon + label)
- iOS: native glass/liquid blur tab bar (matches iOS 18+ "Liquid Glass" style — translucent,
  content shows through slightly on scroll, uses `expo-blur` + native `BottomTabs` from latest
  Expo Router, or React Navigation's native-stack + native bottom-tabs for true native feel)
- Android: Material 3 bottom nav bar with dynamic color, elevation shadow, ripple on tap
- Tabs: **Home | Create (organizer only, center FAB-style) | Notifications | Profile**
- Use **Expo SDK 52+** (latest) — `expo-router` v4 for file-based navigation, `expo-blur` for
  glass effect, `react-native-bottom-tabs` (native bottom tabs library, uses actual
  UITabBarController on iOS and BottomNavigationView on Android — not JS-rendered, so it's
  pixel-perfect native, including the new Liquid Glass look on iOS 18+)

### 3.1 Onboarding / Auth
- **Email + Password** (Firebase Auth) and **"Continue with Google"** — these two only
- iOS: Google button follows Apple's sign-in button guidelines (native look, not web-style);
  email/password form with inline real-time validation (no error only-on-submit)
- Android: official Google Sign-In button style, Material text fields with floating labels
- Role selection screen (Attendee / Organizer signup) — organizer signup extra verification
  fields maangega (CNIC/university email/company email)

### 3.2 Home (Map + Search + Filter, combined)
- Segmented control top pe: **Map | List**
- iOS: translucent nav bar (blur), large title collapsing on scroll (native UIKit behavior)
- Android: Material top app bar with scroll behavior, FAB for "create event" (organizer only)
- Map view: **MapLibre + OpenStreetMap** (`@maplibre/maplibre-react-native`) — chosen because
  it's **completely free**, open-source, no API key, no billing card, no usage limits (unlike
  Google Maps or Mapbox which have paid tiers). Custom map styling supported (dark/light theme
  matching app theme). Pakistan's major cities have solid OSM coverage; smaller-area detail
  can be improved over time via OSM contributions if needed. Clustered pins by city, tap pin →
  bottom sheet preview (iOS: native sheet with rubber-band drag; Android: Material bottom
  sheet)
- **Filter bar** — horizontal scrollable chip row right below search, always visible on Home:
  `All | Hackathon | Events | Gathering | Meetup | Workshop | Tech Talk`
  - Chips come from `/config/categories.ts` (see rules.md Section 2) — adding/renaming a
    category is a one-line config change, never hardcoded per-screen
  - Selected chip has active state (filled/accent color from theme), rest are outlined —
    smooth animated transition on switch (native driver, instant feel)
  - Secondary filters (city, date range) accessible via a filter icon → opens native sheet
- Search bar: native search style per platform (iOS: rounded, cancel button; Android: Material
  search bar with elevation), debounced query — goes through the same repository layer, not a
  separate hardcoded search function
- **Feed style:** cards varied in size for visual interest (like a real social feed, not a
  uniform grid) — e.g. featured/trending event gets a bigger card, regular events standard
  size

### 3.3 Event Detail Screen
- Hero image/banner, organizer badge (verified checkmark)
- Sections: Description, Date/Time, Venue (with "Get Directions" deep link), RSVP count,
  Attendee avatars (stacked circles)
- **Community tab inside event detail** — this is the bridge chat (see Section 4)
- RSVP button: iOS native-style pill button with haptic on tap; Android Material filled button
- Share button → native share sheet (WhatsApp/Instagram story format pre-filled)

### 3.4 Organizer Dashboard
- Tab bar: My Events | Analytics | Profile
- **My Events:** list with status badges (Pending / Approved / Rejected / Live / Past)
- **Create Event flow:** multi-step native form —
  1. Basic info (title, category, description)
  2. Date/time picker (native iOS wheel picker / Android Material date picker)
  3. Location (map pin drop + address autocomplete)
  4. Banner image upload
  5. Review & submit for admin approval
- **Analytics:** views, RSVP count, click-throughs — simple charts (native-feeling, use
  Victory Native or Skia charts, not web-style chart.js look)
### 3.5 Admin Panel (separate app OR web dashboard?)
Recommend: **Web dashboard** (React/Next.js) for admin — admins usually work at desk, not
mobile. Mobile-first for attendees/organizers, web for admin ops. This avoids building a third
native surface for a role that's used rarely and needs bulk actions (tables, filters).

Admin web dashboard sections:
- **Organizer Approvals** — queue of pending organizer signups, view submitted verification
  docs, approve/reject with reason
- **Event Moderation** — pending events queue, approve/reject/edit before publish
- **Reports/Flags** — user-reported events or chat messages, action buttons (remove, warn,
  ban)
- **Analytics** — city-wise event count, active users, top organizers, growth charts
- **Broadcast/Notifications** — send push notification to all users or city-filtered segment

*(If mobile admin access is truly needed later, a lightweight "Admin" role inside the same app
with a locked-down settings-style screen can be added — but start with web to move faster.)*

### 3.6 Notifications Screen
- Native notification list — grouped by type (New Event, RSVP Reminder, Community Message,
  Organizer Approved)
- iOS: native swipe-to-dismiss; Android: Material dismissible list items

### 3.7 Profile Screen
- Saved/bookmarked events, past attended events, edit profile, language toggle (Urdu/English),
  logout

---

## 4. Email System
- **Transactional emails** (Firebase Extensions "Trigger Email" or SendGrid/Resend):
  - Organizer signup confirmation + verification status
  - Event approved/rejected notification
  - RSVP confirmation with calendar invite (.ics attachment)
  - Weekly digest (optional, phase 2): "Events happening near you this week"
- Admin dashboard has a simple template editor for these emails (no need for full CMS,
  just editable subject/body with variables like {{organizerName}}, {{eventTitle}})

---

## 5. Data Model (Firestore)

```
users/{userId}
  - name, email, authProvider (email/google)
  - role (attendee/organizer/admin)
  - verified: bool, verificationDocs: []
  - savedEvents: [eventId]
  - city, language, themePreference (system/light/dark)

events/{eventId}
  - title, description, category
  - location: {lat, lng, address, city}
  - startTime, endTime
  - organizerId, status (pending/approved/rejected/live/past)
  - imageUrl, rsvpCount, attendeeIds: []

organizers/{organizerId}
  - businessName, verificationStatus, docs
  - pastEvents: [], rating

reports/{reportId}
  - type (event/user), targetId, reason, reporterId, status
```

---

## 6. Tech Stack Summary

| Layer | Tech |
|---|---|
| Mobile app | Expo (latest SDK, 52+), `expo-router` v4, native modules via config plugins |
| Backend | Firebase (Auth, Firestore, Cloud Functions, Storage, FCM push) |
| Maps | MapLibre + OpenStreetMap (`@maplibre/maplibre-react-native`) — free, no API key |
| Navigation | React Navigation native-stack + `react-native-bottom-tabs` (true native tab bar) |
| Lists | `FlashList` (Shopify) — not FlatList, for performance |
| Images | `expo-image` with blurhash placeholders |
| Animations | `react-native-reanimated` (native driver only) |
| Icons | Single consistent icon family (Phosphor Icons or SF Symbols + Material Symbols) |
| Admin dashboard | Next.js web app, Firebase Admin SDK |
| Email | Resend or SendGrid via Cloud Functions trigger |
| Charts (organizer/admin analytics) | Victory Native (mobile), Recharts (web admin) |

---

## 7. Phased Roadmap

**Phase 1 — MVP**
- Auth, event CRUD, admin approval (basic web dashboard), map + list discovery, RSVP,
  push notifications, native UI polish (iOS/Android)

**Phase 2 — Growth Features**
- Analytics dashboards, email digests, ratings/reviews, saved events, calendar sync

**Phase 3 — Scale/Monetization**
- Featured/sponsored events, ticketing for paid events (JazzCash/Easypaisa/RAAST),
  QR check-in, verified badge tiers

---

## 8. Open Decisions
- ~~App name~~ → **Resolved: Huddle**
- Admin: confirm web-only vs also needing quick mobile admin actions
- Icon family final pick (Phosphor vs SF Symbols/Material hybrid) — needs a quick visual
  comparison before locking in

---

*See also: **rules.md** for engineering standards (design tokens, zero hardcoding, query
architecture, performance rules, definition of done per screen).*
