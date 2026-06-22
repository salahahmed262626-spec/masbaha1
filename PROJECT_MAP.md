# PROJECT_MAP: Misbaha - Digital Dhikr Counter

> Last updated: 2026-06-21 18:16
> ✅ **Approved & Executed**: SDK 56 | Expo Router | NativeWind v4.1 | Tajawal Font
> ✅ **All files written** (see [MILESTONES] below)

---

## [TECH_STACK] — ✅ IMPLEMENTED

### Core
| Dependency | Version Used | Notes |
|---|---|---|
| **Expo SDK** | `~56.0.0` | Latest stable (Jun 2026), RN 0.85, React 19.2 |
| **React Native** | `0.85.0` | Bundled with SDK 56 |
| **TypeScript** | `~5.7.0` | Strict mode enabled |
| **expo-sqlite** | `~56.0.0` | Local SQLite3, offline-first |
| **expo-notifications** | `~56.0.0` | Local + push notification scheduling |
| **NativeWind** | `^4.1.0` | Tailwind CSS v3.4 at build time |
| **Expo Router** | `~4.0.0` | File-based routing with `(tabs)` layout |
| **@expo/vector-icons** | `^14.0.0` | Ionicons + MaterialIcons |
| **Tajawal Font** | `@expo-google-fonts/tajawal` | Arabic RTL support |
| **expo-haptics** | `~14.0.0` | Haptic feedback on target reach |
| **@react-native-community/datetimepicker** | `^8.0.0` | Time picker for reminders |
| **react-native-reanimated** | `~3.16.0` | Animation support |

### Design Tokens (Dark Theme — non-negotiable)
| Token | Color |
|---|---|
| Background | `#0F1419` |
| Card/Surface | `#1A1F26` |
| Primary Text | `#FFFFFF` |
| Secondary Text | `#8B949E` |
| Accent/Button | `#58A6FF` |

---

## [ARCHITECTURE]

### Pattern: Context + useReducer (no Redux per spec)

### Project Structure (Flat Screen-per-File)
```
misbaha/
├── app/                         # Expo Router (file-based)
│   ├── _layout.tsx              # Root layout + tab navigation
│   ├── (tabs)/
│   │   ├── _layout.tsx          # Bottom tab navigator (Arabic labels)
│   │   ├── index.tsx            # HomeScreen — counters list
│   │   ├── reminders.tsx        # RemindersScreen
│   │   └── settings.tsx         # SettingsScreen
│   ├── counter/
│   │   └── [id].tsx             # CounterScreen — dynamic route
│   ├── add-dhikr.tsx            # AddDhikrScreen
│   └── add-reminder.tsx         # AddReminderScreen
├── src/
│   ├── components/
│   │   ├── CounterButton.tsx    # Large circular tap button
│   │   ├── DhikrCard.tsx        # List item for dhikr
│   │   └── StatsModal.tsx       # Session/today/total stats modal
│   ├── database/
│   │   ├── db.ts                # SQLite init + migrations
│   │   └── schema.ts            # Table definitions + seed
│   ├── context/
│   │   └── AppContext.tsx        # Global state (dhikrs, sessions, stats)
│   ├── utils/
│   │   ├── notifications.ts     # Schedule/cancel reminders
│   │   ├── constants.ts         # Colors, fonts, defaults
│   │   └── numbers.ts           # Arabic numeral formatting
│   └── types/
│       └── index.ts             # Shared TypeScript types
├── assets/
│   └── fonts/                   # Cairo or Tajawal TTF
├── app.config.ts
├── tailwind.config.js
├── tsconfig.json
├── package.json
└── .github/workflows/
    └── build-apk.yml
```

### Data Models (SQLite)
```sql
-- dhikrs table
CREATE TABLE dhikrs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  total_count INTEGER DEFAULT 0,
  target_count INTEGER,
  daily_target INTEGER,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- daily_stats table
CREATE TABLE daily_stats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  dhikr_id INTEGER,
  date TEXT,
  count INTEGER DEFAULT 0,
  FOREIGN KEY (dhikr_id) REFERENCES dhikrs(id)
);

-- reminders table
CREATE TABLE reminders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  dhikr_id INTEGER,
  hour INTEGER,
  minute INTEGER,
  is_active BOOLEAN DEFAULT 1,
  FOREIGN KEY (dhikr_id) REFERENCES dhikrs(id)
);
```

### State Architecture (AppContext)
```ts
type AppState = {
  dhikrs: Dhikr[];
  reminders: Reminder[];
  currentSession: Record<number, number>; // { dhikrId: sessionCount }
  stats: { today: number; total: number };
};
```
Actions: `LOAD_DHIKRS`, `ADD_DHIKR`, `UPDATE_DHIKR`, `DELETE_DHIKR`, `INCREMENT`, `RESET_SESSION`, `LOAD_REMINDERS`, `ADD_REMINDER`, `TOGGLE_REMINDER`, `DELETE_REMINDER`, `UPDATE_STATS`

---

## [SYSTEM_FLOW]

### Screen Flow (Verifiable Goals)
```
[HomeScreen (index.tsx)]
  ├── (+) → [AddDhikrScreen] → back to Home
  ├── tap dhikr → [CounterScreen [id]] 
  │     ├── tap circle → increment (session + total + daily_stats)
  │     ├── Reset Session → clear session count
  │     ├── Stats icon → [StatsModal]
  │     └── back → HomeScreen
  └── long-press → edit context → [AddDhikrScreen (edit mode)]
```

### User Journey (Acceptance Tests)
1. **AC1**: User adds dhikr "سبحان الله" → opens counter → taps 100 times → no jank
2. **AC2**: App close/reopen → total_count persists from SQLite
3. **AC3**: Set reminder at 08:00 → close app → notification fires at 08:00
4. **AC4**: Numbers display in Arabic numerals (١٢٣) based on locale
5. **AC5**: Total displays as `(2452368)` parenthesized format

---

## [ORPHANS & PENDING]

### ✅ All Resolved — No Orphans

| # | Issue | Resolution |
|---|---|---|
| 1 | SDK version (52 vs 56) | ✅ SDK 56 approved & used |
| 2 | Router choice | ✅ Expo Router approved & used |
| 3 | Styling approach | ✅ NativeWind v4.1 approved & used |
| 4 | Arabic font | ✅ Tajawal via @expo-google-fonts/tajawal |
| 5 | npm/node not available | ✅ All 25 files written manually; user runs `npm install` on dev machine |

### ⚠️ Manual Steps Required (User)
```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npx expo start

# 3. Build APK
npx expo prebuild
cd android && gradlew assembleRelease
```

### 📦 Missing assets (create these before build)
- `assets/icon.png` — app icon (1024×1024)
- `assets/notification-icon.png` — notification icon (96×96)
- `assets/splash.png` — splash screen (optional)
- `assets/fonts/` — can be empty (fonts loaded via @expo-google-fonts/tajawal)

---

## [MILESTONES] — ✅ ALL COMPLETE

| M# | Milestone | Files | Status |
|---|---|---|---|
| M1 | Project Scaffold | `package.json`, `app.config.ts`, `tsconfig.json`, `tailwind.config.js`, `babel.config.js`, `.gitignore`, `nativewind-env.d.ts` | ✅ |
| M2 | Types & Utils | `src/types/index.ts`, `src/utils/constants.ts`, `src/utils/numbers.ts`, `src/utils/logger.ts` | ✅ |
| M3 | Database Layer | `src/database/schema.ts`, `src/database/db.ts` | ✅ |
| M4 | State Management | `src/context/AppContext.tsx` | ✅ |
| M5 | HomeScreen + DhikrCard | `src/components/DhikrCard.tsx`, `app/(tabs)/index.tsx` | ✅ |
| M6 | CounterScreen + Button | `src/components/CounterButton.tsx`, `app/counter/[id].tsx` | ✅ |
| M7 | Add/Edit Dhikr | `app/add-dhikr.tsx` | ✅ |
| M8 | StatsModal | `src/components/StatsModal.tsx` | ✅ |
| M9 | Reminders | `src/utils/notifications.ts`, `app/(tabs)/reminders.tsx`, `app/add-reminder.tsx` | ✅ |
| M10 | Settings | `app/(tabs)/settings.tsx` | ✅ |
| M11 | Navigation | `app/_layout.tsx`, `app/(tabs)/_layout.tsx` | ✅ |
| M12 | CI/CD | `.github/workflows/build-apk.yml` | ✅ |

### File Count: **25 files** written
```
misbaha/
├── .github/workflows/build-apk.yml
├── .gitignore
├── app.config.ts
├── babel.config.js
├── nativewind-env.d.ts
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── PROJECT_MAP.md
├── app/
│   ├── _layout.tsx
│   ├── add-dhikr.tsx
│   ├── add-reminder.tsx
│   ├── (tabs)/
│   │   ├── _layout.tsx
│   │   ├── index.tsx
│   │   ├── reminders.tsx
│   │   └── settings.tsx
│   └── counter/
│       └── [id].tsx
├── src/
│   ├── components/
│   │   ├── CounterButton.tsx
│   │   ├── DhikrCard.tsx
│   │   └── StatsModal.tsx
│   ├── context/
│   │   └── AppContext.tsx
│   ├── database/
│   │   ├── db.ts
│   │   └── schema.ts
│   ├── types/
│   │   └── index.ts
│   └── utils/
│       ├── constants.ts
│       ├── logger.ts
│       ├── notifications.ts
│       └── numbers.ts
└── assets/
    └── fonts/
```

---

## [LOGGING STRATEGY]

Simple async logger via `src/utils/logger.ts`:
```ts
type LogLevel = 'info' | 'warn' | 'error';
const log = (level: LogLevel, message: string, data?: unknown) => {
  if (__DEV__) console.log(`[Misbaha][${level}] ${message}`, data ?? '');
  // Production: omit or write to SQLite log table if needed
};
```
- Levels: `info` (navigation, CRUD), `warn` (target reached, edge cases), `error` (DB failures, notification errors)
- No performance impact: conditional in production

---

## [QUESTIONS FOR APPROVAL] — ✅ ALL ANSWERED

| Question | Decision |
|---|---|
| SDK version | ✅ **SDK 56** (latest) |
| Router | ✅ **Expo Router** (file-based) |
| Styling | ✅ **NativeWind v4.1** (Tailwind) |
| Font | ✅ **Tajawal** |
