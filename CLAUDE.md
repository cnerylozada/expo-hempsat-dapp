# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Product

**hempsat** is a mobile app (Expo / React Native) for smallholder farmers. A farmer registers a farm and its areas, then records regenerative practices on each area over a season. Every important step is signed with the farmer's wallet (thirdweb), and the data is meant to count toward credits (see the copy in `WhyPracticesSheet`; the credit mechanism itself is not in this repo). The app is dark-mode only.

Flow: sign in with a wallet → verify identity (Persona) → register a **farm** → register **areas** inside it → start a **practice** on an area → **check in** during the season → **close** it at harvest.

### Business rules

Rules the app enforces or shows today. If one changes, change its zod schema or constant, not the screen.

- **Identity.** A user is verified when `inquiry_id` is set (Persona, `validate-id-card`). Everyone sees an `InstructionsCard` with the reasons ("Compliance", "Trust", "Access"). Verified users see their ID card; the rest see a "Please identify yourself" button. The app does **not** block farm registration without verification today; the copy only says verification unlocks it. Confirm with the backend before relying on either.
- **Farm** (`registerFarmSchema`): name of 10+ characters, 1 to 3 title-deed photos (`MAX_TITLE_DEED_PHOTOS`), each at least 600×900 and portrait, a location, and a boundary of at least 3 points.
- **Area** (`registerAreaSchema`): name 10+ characters, description 30+, a tillage practice (conventional / reduced / no-till / native-fallow) and a crop, 1 to 3 photos (`MAX_AREA_PHOTOS`, either orientation, at least 600×900), years and months already under the practice (months 0 to 11), a boundary of at least 3 points, and a wallet signature (`attestationSignature`) added by "Sign and save" right before the request.
- **Crops:** hemp, maize, beans, potato, quinoa, coffee, cacao, fallow (`CROPS`).
- **Practices.** Three MVP practices: `mulching` ("Mulch & keep crop residue"), `organic_amendments` ("Compost & manure") and `cover_crops` ("Cover crops & beans"). Rules shown to the farmer (`PRACTICE_RULES`): only one practice at a time on each area, and once the start is signed it can't be changed. A practice is active while `finishedAt` is `null`. Lifecycle: Start → Check in (photos and notes) → Close at harvest, after which a new one can start.
- **Mulching start** (`registerPracticeSchema`): crop, planting date (optional), date applied, material (crop residue / straw or hay / leaves and cuttings / other, with a name for "other"), fresh or dry, source (this farm or brought in, with a description when brought in), amount in kg above 0, coverage (all / about half / a small part), 1 to 4 photos (`MAX_MULCH_PHOTOS`), and what happened before: plowed or hoed (how many times, how much of the area), chemical fertilizer (urea / NPK / other, amount in kg above 0), burned something, or none of these. "None of these" excludes the others.
- **Mulching check-in** (design agreed, not merged yet, see Roadmap): 3 steps. "The mulch today" (date, how much is still covered, photos, whether more mulch was added), "Since last check-in" (the same events as above, each with a "When?" date), and "Review & sign".

### Features

| Area | State |
| --- | --- |
| Wallet sign-in (thirdweb) and JWT session | done |
| Identity verification (Persona) and ID card sheet | done |
| Farms: list, register (photos, location, boundary), detail with 5-day forecast | done |
| Areas: list, register (photos, boundary, signature), detail | done |
| Practices: list per area, choose a practice, detail, register mulching | done |
| Mulching check-ins | in progress, parked in `git stash` (see Roadmap) |
| Close a practice at harvest | not started |
| `organic_amendments` and `cover_crops` forms and detail bodies | not started (the choice cards and info sheets exist) |
| Migration to gluestack v5 / NativeWind v5 | in progress on `feature/gluestack-setup`, bundles, not yet checked on a device |

### Roadmap

1. **Finish the gluestack v5 migration.** Run it on a device with `npx expo start -c` and check: icon and spinner colours, `Image` sizing, `ScrollView` and `FlatList` content padding and gaps, the bottom sheets (the farm cards needed an `ItemSeparatorComponent`), and the native build with reanimated 4.2 and worklets 0.7 (above what Expo SDK 54 expects). Then merge it.
2. **Mulching check-ins.** The work is in `stash@{0}` ("check-ins mulching wip", from `feature/check-ins-mulching`): route `register-check-in`, `components/practices/check-ins/mulching/` (form, three steps, schema, models). It was written against the old setup, so after `git stash pop` its icons (`Ionicons`, `cssInterop`) must be ported to `Icon` and Lucide. Still missing: the Review step shows only step 1 (add step 2), the save is a placeholder with no server function (`registerCheckInInPractice`, a mutation that invalidates the practice query and goes back, using `practiceId`), and the `MulchRemaining` values and the practice ids are guesses to check against the backend.
3. **Close a practice** (set `finishedAt` at harvest).
4. **Organic amendments and cover crops:** register forms, `*StartDetails`, check-ins.
5. **Later:** a light theme if farmers read the app outdoors (dark is the only theme; the tokens and the five switches are described under Styling and UI).

### Conventions

- **Commits:** a lowercase prefix and a short subject (`feat:`, `refact:`, `docs:`). Commit only when asked.
- **Where code goes:** a screen in `app/`, a feature's components in `components/<feature>/`, and a component moves to `components/shared/` once a second feature needs it. Server calls live in `server/`, query keys in `libs/queryKeys.ts`, and validation in a zod schema next to its form.
- **No `any`.** Use a typed error class or a proper type.
- **Check before reporting done:** `npx tsc --noEmit` (the errors in `components/ui/badge`, `bottomsheet` and `spinner` are upstream), and `npx expo export --platform android` after any dependency or config change.

## Commands

```bash
# Run on Android (development build — Expo Go is NOT supported)
npx expo run:android

# Run on iOS (development build)
npx expo run:ios

# Regenerate native folders after adding new native packages
npx expo prebuild --clean

# Start Metro bundler only (for an already-built app)
npx expo start

# Type check
npx tsc --noEmit

# Lint
npx expo lint
```

## Environment

Requires a `.env` file at the root (not committed — see Key Constraints) with:

```
EXPO_PUBLIC_THIRDWEB_CLIENT_ID=your_client_id
EXPO_PUBLIC_API_URL=http://<your-lan-ip>:3000/api/v1
EXPO_PUBLIC_PERSONA_TEMPLATE_ID=your_persona_template_id
```

The thirdweb client is initialized in `libs/thirdweb.ts` and will throw at startup if `EXPO_PUBLIC_THIRDWEB_CLIENT_ID` is missing.

`EXPO_PUBLIC_API_URL` must point to a host reachable from the device/emulator (a LAN IP, not `localhost`, when testing on a physical device). This IP changes whenever the dev machine reconnects to a network — update `.env` and restart Metro when requests start hanging in a perpetual loading state.

## Architecture

### Routing

File-based routing via expo-router. The entry point is `index.js` (not `app/`), which imports the thirdweb polyfill adapter before `expo-router/entry` — this order is mandatory.

Route structure:

- `app/index.tsx` — redirects to `/(drawer)/home`
- `app/(drawer)/` — drawer navigator (main shell): `home`, `login`, `dashboard`
- `app/(drawer)/dashboard/` — `farms/` and `identification/`
- `app/camera.tsx` — full-screen camera route, outside the drawer

Farms nest by level, and **each level has its own `_layout.tsx` that lists only its direct children** (a parent never names a grandchild):

```
farms/                         Stack: index, register-farm, [farmId]/(tabs), [farmId]/areas
  [farmId]/(tabs)/             Tabs: index (farm), conditions
  [farmId]/areas/              Stack: register-area, [areaId]
    register-area.tsx          register an area (named like register-farm)
    [areaId]/                  Stack: (tabs), practices
      (tabs)/                  Tabs: index (area), practices (list)
      practices/               Stack: register-summary (pick a practice), register-practice, [practiceId] (detail)
```

- A folder next to a `Tabs` layout becomes a tab, so a screen that must not be a tab goes in a sibling Stack (e.g. `areas/register-area.tsx`), not in the `(tabs)` group.
- A nested layout is registered in its parent with `headerShown: false` (e.g. `[farmId]/areas`, `practices`), otherwise the header is drawn twice.
- Fixed names (`register-area`, `register-practice`) win over dynamic segments (`[areaId]`).
- A register form is always pushed from the screen below it, so on success it leaves with `router.back()` (register-farm, register-area). `router.replace` would push a second copy of the list.
- Typed routes (`experiments.typedRoutes`) regenerate only when Metro starts. A new route shows as a `tsc` error until `npx expo start` has run once.
- A screen sets its header title at runtime through the navigator that owns it: `useNavigation("/(drawer)/dashboard/farms/[farmId]/areas/[areaId]").setOptions({ title })` (see the area detail screen).

### Thirdweb Integration

- `libs/thirdweb.ts` — exports `thirdwebClient` (singleton). Import this wherever blockchain calls are needed.
- `@thirdweb-dev/react-native-adapter` is imported in `index.js` as a polyfill before anything else.
- `metro.config.js` has `unstable_enablePackageExports: true` and `unstable_conditionNames` required by thirdweb.
- `package.json` overrides `react-native-quick-base64` to `3.0.0` to fix a JSI compatibility issue with React Native new architecture (which is enabled).

### Providers

- `providers/AppProviders.tsx` — wraps the root with `ThirdwebProvider`, `QueryClientProvider`, `AuthProvider`, and `PhotoProvider`, in that order. Mounted once in `app/_layout.tsx`, which additionally mounts `GluestackUIProvider` and the local `ThemeProvider` (the latter stays in `_layout.tsx` since it depends on the `useColorScheme()` hook).
- `providers/AuthProvider.tsx` — manages the JWT session via `expo-secure-store` under the key `"jwt"`.
- `providers/PhotoProvider.tsx` — camera/gallery photo capture state.

### Data Fetching

- `@tanstack/react-query` is used for all server data fetching; avoid manual `useState`/`useEffect`/`useFocusEffect` fetch patterns for new screens.
- `libs/queryKeys.ts` — single source of truth for query keys, organized by domain (e.g. `queryKeys.farms.myFarms`, `queryKeys.users.myUser`). Use these keys for both `useQuery` and any `invalidateQueries` calls — do not inline ad-hoc key arrays.
- `server/*.ts` — one file per domain (`server/farms.ts`, `server/users.ts`, `server/auth.ts`) exporting fetch functions that take a `token: string | null`. Get that token from `useAuth()` in the calling screen — do not call `SecureStore.getItemAsync("jwt")` directly; `AuthProvider` already holds it. (Two screens still do the direct read: `dashboard/farms/register-farm.tsx:78` and `dashboard/identification/validate-id-card.tsx:31`. Both are mutations, not queries; migrate them when touched. These line numbers drift — `register-farm.tsx` in particular gets restructured often — so if the read isn't at that line, `grep -n "SecureStore.getItemAsync" -r app` before assuming it's gone.)
- `server/http.ts` — `throwIfNotOk(response, fallbackMessage?)` is the shared error path for every `server/*.ts` fetch. It parses the JSON body and throws `TokenExpiredError(body.error)` when `body.code === "TOKEN_EXPIRED"`, otherwise `Error(body?.error ?? fallbackMessage)` — so `useQuery`'s `error.message` reflects the backend's actual error.
- `components/authedRequests.ts` — `useAuthedQuery(queryKey, queryFn)` wraps `useQuery` and calls `onSignOut()` when the query throws `TokenExpiredError`, then rethrows. **Use this instead of bare `useQuery` for any authenticated request**, otherwise an expired token leaves the user in a signed-in UI making failing calls.
- `components/farms/schemas.ts` — `registerFarmSchema`, the single zod schema for the register-farm form (`name`, `titleDeedPhotoList`, `location`, `boundaries`). Each field pairs its type check with a custom message (e.g. `z.object({...}, { message: "Location is required" })` for the missing case, `.min(n, "...")` for a length/count check) — match that shape rather than leaving a field to fall back to zod's generic error.
- `server/weather-metrics.ts` — fetches 5-day forecast from Open-Meteo (`getFiveDayForecastList`). Uses the `openmeteo` SDK with `daily` (temperature, weather_code) and `hourly` (relative_humidity_2m) variables. Returns `IForecast[]`.
- `server/models/` — domain types returned by the `server/*.ts` fetch functions, split in files: `farms.ts` (users, farms, areas, forecast, `CROPS`/`Crop`, `TillagePractice`) and `practices.ts` (the `practices` table: `PracticeType`, `CoverageLevel`, `FertilizerType`, `IPracticeSummary`, `IPractice` = the summary row plus `details` (the only part that varies per practice type) and `photoList`), plus one file per practice type in `practices_type/` that mirrors the table of that type (`practices_type/mulching.ts`: the enums only `mulching_practices` uses, `IMulchingDetails`, `CreateMulchingInput`). Raw backend shapes are `IRaw*` (snake_case) and the mapped ones drop the `Raw` and use camelCase, with dates as `Date` (`IRawFarm` → `IFarm`, `IRawAreaSummary` → `IAreaSummary`, `IRawPracticeSummary` → `IPracticeSummary`); screens only see the mapped types.
- **Naming of `server/*.ts` functions.** A list is `get<Thing>ListBy…` (`getMyFarmList`, `getAreaListByFarmId`, `getPracticeListByAreaId`), a single item `get<Thing>ById`, a create `register<Thing>In<Parent>` (`registerFarm`, `registerAreaInFarm`, `registerMulchingPracticeInArea`; a practice is registered by its type, so `registerCoverCropPracticeInArea` later). The body parameter of a create is always called `requestBody` (typed `Create<Thing>Input`), like `signIn`. The backend already sorts the lists it returns, so do not re-sort in the client unless the endpoint does not.
- **Uploads.** Photos are always `photoList`, going out and coming back (`IAreaDetail.photoList`). Every photo upload sends its files under the field `photoList` (farms, areas and mulching), through `appendPhotos` in `server/utils.ts`. A `FormData` turns every non-Blob value into a string (`null` becomes `"null"`), so an optional field is left out of the body, not sent empty: `if (value) formData.append(...)`. Fields that only apply to one answer (`materialOther`, `sourceDescription`, `plantedAt`) are optional in the zod schema and sent only when they apply.
- `server/areas.ts` — areas of a farm (`byFarmId`, `byId` keys in `queryKeys.areas`). `server/practices.ts` — the practices of an area (`queryKeys.practices.byAreaId`) and, in `server/practices_type/mulching.ts`, `registerMulchingPracticeInArea` (POST `/practices/:areaId/mulching`, `multipart/form-data`). After it succeeds, `RegisterMulchingForm` invalidates the list and goes back to the area screen with `router.dismissTo`.

### Authentication

- `providers/AuthProvider.tsx` manages the JWT session. On mount it reads the token from `SecureStore` and calls `isTokenExpired(token)` (client-side JWT `exp` decode, no network call) — if already expired, it calls `onSignOut()` immediately instead of leaving the user in a half-authenticated state.
- `server/auth.ts` — `signIn`/`signOut` (POST `/auth/sign-in`, `/auth/sign-out`, same throw-on-`!response.ok` convention as other `server/*.ts` files); `getTokenExpiry`/`isTokenExpired` decode the JWT payload locally.
- **Two distinct expiry paths.** Expiry _before_ mount is caught by `AuthProvider`'s `isTokenExpired` check (local decode). Expiry _during_ a session is caught server-side: the backend returns `code: "TOKEN_EXPIRED"`, `throwIfNotOk` turns it into `TokenExpiredError`, and `useAuthedQuery` signs the user out. Both are needed — neither covers the other's case.
- **Wallet auto-connect gotcha**: `ConnectButton` mounts an internal `<AutoConnect>` by default, which forwards whatever `onConnect` prop you gave it. On `app/(drawer)/login.tsx` this means a still-valid wallet session would silently reconnect and re-fire the sign-in flow with no user interaction — hence `login.tsx`'s `ConnectButton` always sets `autoConnect={false}`. Dashboard's `ConnectButton` (`app/(drawer)/dashboard/index.tsx`) keeps the default (enabled) — it has no `onConnect` handler, and it only ever mounts once `isAuthenticated` is already `true`, so silently reconnecting there is safe and desired (keeps the wallet connected across app restarts for an already-valid session).
- **Disconnect gotcha**: always disconnect via the `useDisconnect()` hook's `disconnect(wallet)`, never call `wallet.disconnect()` directly. The manager-level `disconnect` clears the persisted `LAST_ACTIVE_EOA_ID` (what `AutoConnect` checks on next launch); calling `wallet.disconnect()` directly skips that, so the wallet silently reconnects on the next app open despite having been "signed out."

### Weather

- `server/weather-metrics.ts` — Open-Meteo integration. Fetches `temperature_2m_max`, `temperature_2m_min`, `weather_code` (daily) and `relative_humidity_2m` (hourly, averaged per day). Returns `Promise<IForecast[]>` for 5 days.
- `components/farms/utils.ts` — `getWeatherInfo(code)` maps WMO weather codes to `{ icon, label }`. `getDayLabel(date, index)` returns `"Today"` for index 0 or a short weekday name (UTC timezone to avoid offset issues).
- `components/farms/WeatherForecastCard.tsx` — displays the 5-day forecast: today in a full-width row, the next 4 days in a compact horizontal row below.

### Maps & Geolocation

- `react-native-maps` (`MapView`, `Marker`, `Polygon`, `Polyline`), Google-provided (`PROVIDER_GOOGLE`). The API key lives in `app.json > android.config.googleMaps.apiKey`, hardcoded rather than sourced from `.env` — there's a matching `GOOGLE_MAPS_API_KEY` already sitting in `.env`, but no `app.config.ts` exists to read it into `app.json` (static JSON can't read `process.env`), so that variable is currently unused. The key isn't a secret in the usual sense — it ships in every built APK regardless of where it's sourced from — what actually protects it is the Android application restriction (package name + signing SHA-1) set in Google Cloud Console; moving it to `.env`/`app.config.ts` would be repo hygiene (keeps it out of `git log`), not a security fix.
- **Form field spacing.** Every shared input follows the same rule: the label has `mb-0` (gluestack's `FormControlLabel` has a built-in `mb-1`), an optional description sits right under it, and the control has `mt-2`. A field with no label or description still gets the 8px above the control. Keep it when adding an input.
- **Printing dates.** Always `formatDate` from `components/shared/utils.ts` on a `Date`; map timestamps with `new Date(iso)` in `server/*.ts`, never parse in a component. The only exception is `getDayLabel` (weather), which uses UTC on purpose.
- `components/shared/` — a file goes here if it **knows nothing about a specific feature** (generic UI, generic validation) **or is used by two or more features**. Anything else stays in its feature folder (`components/farms/` — register-farm-specific fields like `FarmLocationField`, `FarmBoundaryField` — or `components/areas/register-area/`) until a second feature needs it, then moves up. A generic file belongs here even with a single caller today (`InfoCard`); `TimeUnderPracticeField` and `SignAndSaveAreaModal` stay in `areas/register-area/` because they carry area-specific copy. Root `components/` keeps only layout/navigation (`ScreenLayout`, `StackHeaderLeft`, `LoadingScreen`, `ThemedText`). Currently: the generic UI set — `AppButton`, `AppTextInput`, `AppNumberInput`, `AppRadioGroup`, `AppSelect`, `AppChipGroup`, `AppCheckbox`, `AppDateInput` (a box that opens the system date picker; takes a `Date`), `StatusBanner`, `InstructionsCard`, `InfoCard`, `FieldRow`, `SectionTitle`, `ReasonRow` (an icon in a tinted circle with a bold title and a muted description, `size` `md` for a list inside a card or `lg` for a row that is a card on its own; draws no card itself); `Stepper` (steps of ONE form: "Step 1 of 4", one bar per step, and the current step's `label` and `description`, so a step never writes its own intro text; display only, the screen owns the step and the Back/Next buttons; finished bars are tappable when `onStepPress` is given) and `FlowProgress` (where the user is in a flow of several screens: `variant="list"` explains the flow, `variant="compact"` is the one-row summary for the page that starts it; no numbers, a check means done; each step has a `subtitle` for the list and a `shortSubtitle` for the compact row) — keep the two apart; `PhotoGallery` (sideways-scrolling thumbnail row, with an "N photos · swipe to see all" caption from 4 photos on, + full-screen viewer with zoom and its own close button below the safe-area inset, built on `react-native-image-viewing`, no native code); `PhotoListField`, `useCameraPhotos`, `MapHeader`; `models.ts` (what areas and practices both use: `TILLAGE_PRACTICES`, `PRACTICE_COLORS`, typed by `TillagePractice` from `server/models/farms.ts`, which also holds `CROPS`/`Crop`; the form-only lists derived from them, `tillagePracticeOptions` and `cropOptions`, live in `areas/register-area/models.ts`); `schemas.ts` (`photoShape`, the base rules every photo shares — no pixel-size rule on purpose, each form adds its own `.refine`: `farms/schemas.ts` requires portrait ≥ 600×900 for title deeds, `areas/register-area/schemas.ts` accepts either orientation); `BoundaryDrawingMap.tsx` (the full-screen map surface for drawing a farm's boundary — long-press to drop a point, `Polyline` at 2 points, filled `Polygon` at 3+), `BoundaryDrawingPanel.tsx` (its bottom overlay: map-type toggle, point/area readout, Confirm/Reset/Done), and `utils.ts` (`formatDate`, the one way to print a date: en-US, short month, e.g. "Jan 5, 2026"; the `LatLng` type, `polygonAreaInSquareMeters`/`formatArea` — shoelace formula on an equirectangular projection, no geodesic library is installed for this — and the shared `Alert.alert(...)` copy for the location-off/permission-denied cases).
- **`BoundaryDrawingMap` needs a real `Modal`, not inline rendering.** Its root is `flex-1`, which only resolves to a real full-screen size against a container that has full-screen bounds. `FarmBoundaryField` (in `components/farms/`) is what actually uses it, and it's nested inside `register-farm.tsx`'s `ScrollView` — rendering `BoundaryDrawingMap` directly there gives it nothing bounded to fill, and in practice its native `MapView` can end up measuring against the raw window instead, ignoring the screen's own safe-area layout (status bar included). `FarmBoundaryField` wraps it in RN's `Modal` (first and, so far, only use of `Modal` in this codebase) instead. Leave `statusBarTranslucent` unset — its default `false` is what keeps the modal's own window off the status bar on Android; `BoundaryDrawingMap`'s header also adds `useSafeAreaInsets().top` itself as a second layer, in case it's ever hosted some other way.
- `expo-location` — `hasServicesEnabledAsync()` (the device's location toggle) and `getForegroundPermissionsAsync()` (this app's permission) are independent; permission can be `"granted"` while location is off, and either way a silently-absent blue dot on the map gives no error to react to. Check both, as `BoundaryDrawingMap` and `FarmLocationField` do.

### Layout Conventions

- `components/ScreenLayout.tsx` — full-screen padded wrapper (`flex-1 p-6`). Pass directly as `screenLayout={ScreenLayout}` on any `Stack` navigator. For `Drawer` screens (which do not support `screenLayout`), import and wrap the screen's return value with `<ScreenLayout>` directly in the screen file.
- `components/StackHeaderLeft.tsx` — renders `HeaderBackButton` (calls `router.back()`) when `canGoBack`, otherwise `DrawerToggleButton`. Add to any `Stack` via `screenOptions={{ headerLeft: (props) => <StackHeaderLeft {...props} /> }}`. Do not use `useNavigation` + `StackActions.pop()` — that dispatches to the parent Drawer navigator and throws a POP warning.
- `components/LoadingScreen.tsx` — centered `ActivityIndicator` (`flex-1 justify-center items-center`, `size="large"`). Use for any full-screen loading state instead of inlining the same `View`/`ActivityIndicator` pair.
- **Spacing scale: 1, 2, 3, 4, 6, 8 (4, 8, 12, 16, 24, 32 px), plus 0.** The only steps allowed for padding, margin and gap. No half steps (`gap-1.5`), no `5`, `10` or other in-betweens, no arbitrary values (`gap-[13px]`), and no inline `padding`/`margin` except the safe-area inset (`paddingBottom: bottom`). If a design asks for 6 or 10 px, round to the nearest step. What each step is for:
  - `gap-6`: between blocks and cards (a screen's outer `View`, a list's separator or content container, a form's `ScrollView` and each of its steps).
  - `gap-4`: between the parts of a card (its title, its body) and inside a bottom sheet (`gap-4 pb-6`). Cards are `p-4`; compact ones (`InfoCard`, `StatusBanner`, an `AppRadioGroup` option) are `p-3`.
  - `gap-3`: related items (a `SectionTitle` or question and its content, stacked `FieldRow`s, a button and the banner that explains it, a Back/Next pair, a list of options, a list row and its icon circle).
  - `gap-2`: an icon next to its text, chips. Pills are `px-3 py-1`, chips and `AppCheckbox` `px-3 py-2`.
  - `gap-1`: a title over its description.
  - `8` is for the rare large offset (the viewer's close button).
  - Prefer `gap` on the parent to margins on the children; the one regular margin is the control's `mt-2` in the form-field rule above.
  - `components/ui/` is gluestack's own source and keeps its own values.

### Practices (`components/practices/`)

Everything specific to the practices flow. `utils.ts` holds `PRACTICES`, one `PracticeInfo` per practice (`id`, `name`, `summary`, and an `info` block with the sheet's `title`, `about`, `benefits` and `asks`). The three MVP practices are `mulching`, `organic_amendments` and `cover_crops`, and the ids are a guess until they are checked against the backend. Adding a practice later means adding one entry; the components below take a `PracticeInfo` and know nothing else about a practice.

- The practice colours live in `PRACTICE_COLORS` (`components/shared/models.ts`, a `Record<PracticeType, string>` like `TILLAGE_PRACTICES`), not in `PracticeInfo`, so anything that shows a practice can read them. They are 6-digit hex strings on purpose, because they go into inline `style` (the dot) and cannot be theme tokens. Look them up by the practice's `id`.
- `PracticeLabel` — the colour square plus the name; it takes only `name` and `color`, not a `PracticeInfo`. `size` is only `"md"` (default) or `"lg"`, and `"lg"` is for `PracticeOption`, the one place the name is the card's title.
- `PracticeOption` — one choice in "which practice?". Only the radio selects, the rest of the card does nothing, and the info icon calls `onInfoPress`. No form library: the screen holds the selected id.
- `PracticeInfoSheet` — the "what is this practice?" sheet, rendered once per screen (see Bottom sheets). It takes `practice` (optional, nothing is drawn without one) and `onClose`.
- `WhyPracticesSheet` — the "Why these 3 practices?" sheet (the three practice colours, a title and the four `WHY_THESE_PRACTICES` cards from `utils.ts`). It takes only `onClose`. `register-summary.tsx` opens it from a text button under the options. Because a `BottomSheet` ref opens only its own portal, it sits in its own `<BottomSheet ref>` nested next to the one for `PracticeInfoSheet`; two portals under one ref would open together.
- `PracticeCard` — one practice in an area's list. It takes an `IPracticeSummary` and maps it itself (practice from `PRACTICES`, crop label, a "Practice started … · Practice finished …" period, tillage label). It is active when `finishedAt` is `null`: highlighted border and background plus an "In progress" tab stuck to the top right corner; otherwise a plain card. With `onPress` the whole card is pressable, and a finished card shows a chevron centred on the right (an active one has none); without it (the detail screen) it is display only. A `type` missing from `PRACTICES` renders nothing.
- `details/` — the body of the practice detail screen, one component per practice type. `MulchingPracticeDetails` fetches the mulching practice itself (takes `areaId` and `practiceId`) and shows `CheckInTimeline` (`components/check-ins/`, mock data for now) plus "How you started mulching" (amount and material, coverage sentence, `PhotoGallery`, the check-in photo hint); the screen renders it only when `practice.type === "mulching"`. `cover_crops` and `organic_amendments` get their own `*PracticeDetails` later.
- `PRACTICE_FLOW_STEPS` (in `utils.ts`) — Start / Check in / Close, for `FlowProgress`. `PRACTICE_RULES` — the "before you start" notes, shown with the shared `InstructionsCard`.
- `practices/register-summary.tsx` uses all of these: `FlowProgress` on step 0, one `PracticeOption` per practice, an `InstructionsCard` with `PRACTICE_RULES`, one `PracticeInfoSheet`, and the "Why these 3 practices?" button with its `WhyPracticesSheet`. A footer button stays disabled until a practice is picked, then pushes `register-practice` with `{ farmId, areaId, type }`.
### Bottom sheets

Use gluestack's `components/ui/bottomsheet`, the way `IdentityCardSheet` does: the screen wraps its content in `<BottomSheet ref>` (context only, draws nothing), renders one `*Sheet` component built from `BottomSheetPortal` + `BottomSheetBackdrop` + `BottomSheetDragIndicator` + `BottomSheetContent` next to the content, and opens it with `ref.current?.open()` / `close()`.

- **The sheet must be rendered at the screen's top level, not inside a card or a list item.** This sheet is not a modal and is drawn inside its parent view, so inside a card it would be sized to the card. For a list, keep the selected item in state, render one sheet, and let each item only call an `onInfoPress`.
- Always keep `BottomSheetPortal` mounted and gate only its content (`{practice && ...}`), because `open()` does nothing if the sheet has not mounted yet.
- `@gorhom/bottom-sheet`'s `BottomSheetModal` was tried and dropped: it needs a `BottomSheetModalProvider` in `app/_layout.tsx` and is a second way to do the same thing.
- Needs the `GestureHandlerRootView` already in `app/_layout.tsx`.

### Styling and UI (gluestack-ui v5 + NativeWind v5)

Stack: gluestack-ui v5 components, styled with `className` through NativeWind v5 on Tailwind CSS v4. There is **no `tailwind.config.js`**: the theme tokens live in `global.css` (project root), imported first in `app/_layout.tsx`. `postcss.config.mjs` loads `@tailwindcss/postcss`, `metro.config.js` wraps the config in `withNativewind(config)`, and `babel.config.js` has only `babel-preset-expo` and the `react-native-worklets/plugin` (no `nativewind/babel`, v5 uses PostCSS).

- **Colours** are CSS variables in `global.css` (`--primary`, `--background`, `--border`, …) exposed as `bg-primary`, `text-foreground`, `border-border`, `text-destructive`, `text-muted-foreground`. To change the palette, edit `global.css`; the old `tint`/`text`/`subtext` classes no longer exist.
- **`className` works on core React Native components** (`View`, `Image`, `ScrollView`, `FlatList`, …) because NativeWind turns on `globalClassNamePolyfill`.
- **`cssInterop` no longer exists.** For a third-party component whose colour is a prop, use `useCssElement` with a `StyledConfiguration` (see how `components/ui/spinner` and `components/ui/icon` do it), never a per-file call.
- **Dark mode only.** `GluestackUIProvider mode="dark"`, `ThemeProvider value={DarkTheme}`, `StatusBar style="light"`, thirdweb `theme="dark"` and `userInterfaceStyle: "dark"` in `app.json`. Don't read the colour scheme or add `dark:` variants; if a light mode ever comes back, those five places are where it goes.
- **Icons:** `import { Icon } from "@/components/ui/icon"` plus a component from `lucide-react-native`: `<Icon as={Camera} size={20} className="text-primary" />`. Never `@expo/vector-icons`. A prop that takes an icon is typed `LucideIcon` and receives the component (`icon={CirclePlus}`), not a string. Lucide has one outline style, no filled variants.
- **Icon sizes: four variants, never a number.** `sm` 16 (inline with small text, stats, checkbox tick, banners) · `md` 20 (the default: buttons, select, cards, section titles) · `lg` 24 (sheet and header icons) · `xl` 32 (hero and display icons: login mark, camera actions, ID card, weather today). The only number allowed is the `size` React Navigation hands to a tab or drawer `tabBarIcon`. Need a new size? Think twice, then add a variant to `components/ui/icon/index.tsx`; don't type a number.
- **Loading:** use `Spinner` from `components/ui/spinner`, not `ActivityIndicator`.

#### Components (`components/ui/`)

Vendored source copied from gluestack, not an imported library. Edit them if needed, but prefer upstream defaults.

```bash
npx gluestack-ui@latest add <name> [<name> ...]
rm -f .npmrc   # the CLI writes legacy-peer-deps=true there
```

- Check `git diff package.json metro.config.js babel.config.js global.css` afterwards; the thirdweb settings in `metro.config.js` (`unstable_enablePackageExports`, `unstable_conditionNames`, the crypto alias) must survive.
- Some components add packages (`bottomsheet` → `@gorhom/bottom-sheet`, `radio` → `lucide-react-native`, `select` → `@legendapp/motion`, `badge` → `react-native-svg`). Run `npx expo install --check` after adding one.
- Files in `components/ui/` that produce `tsc` errors (`badge`, `bottomsheet`, `spinner`, and `pressable` types) are upstream source; the app code must stay clean. Two files are edited on purpose, so re-check them after an `add`: `icon/index.tsx` (`size` accepts a number, plus the four size variants) and `bottomsheet/index.tsx` (`handleClose` calls `bottomSheetRef.current?.close()`; upstream only sets state, and gorhom's `index` prop is just the initial index, so the sheet never closed).

#### Installing packages

- `nativewind` is pinned **exactly** to `5.0.0-preview.4` (its `rc` versions need `react-native-css@4`). `lightningcss` is pinned to `1.30.1` in `overrides` and `resolutions`.
- A plain `npm install` fails on a peer conflict (`@legendapp/motion` wants `nativewind@>=4`, which a prerelease can't satisfy), so use `npm install --legacy-peer-deps`. That flag drops auto-installed peers, which is why `react-native-nitro-modules` is a direct dependency; if the build says it can't find it, reinstall it.
- `react-native-reanimated`, `react-native-worklets`, `react-native-svg` and `react-native-safe-area-context` are above what Expo SDK 54 expects (the gluestack docs ask for these versions). If the native build breaks, `npx expo install <package>` puts one back on the SDK version.

#### App components

- `components/ThemedText.tsx` and `components/ThemedButton.tsx` are old primitives being replaced; prefer gluestack for new UI. The replacements are the small library in `components/shared/` (`AppButton`, `StatusBanner`, `InstructionsCard`, …), built from `Box`/`Pressable`/`Text` and `Icon`, styled only with theme-token classNames. Reach for one of these before writing a new one-off styled `View`.
- **`AppButton` icons.** The icon always sits after the text (`AppButton` has no position prop, on purpose). The rules:
  - Every main action has an icon, so buttons look alike: save `Save`, review `ClipboardCheck`, confirm a map point `MapPinPlus`, done `Check`, next/continue `ChevronRight`, plus the object icons below (camera, map, location, wallet, fingerprint, lock). The exceptions are Cancel and Back, which dismiss or go back (see below).
  - `ChevronRight` means "takes you to another screen or step" (See details, Continue with …).
  - One meaning, one icon: create/start `CirclePlus`, boundary `Map`, identity `Fingerprint`, sign `Wallet`, photo `Camera`, location `LocateFixed`, retry/reset `RefreshCw`, navigate `ChevronRight`.
  - Never an icon on Cancel, Back or another dismiss action, so the main action of a pair stands out (the icon always sits after the text, which reads wrong for "Back").
  - Text is a sentence-case verb phrase ("Start verification", not "Start Verification").

### Path Alias

`@/` maps to the project root (configured in `tsconfig.json`).

## Key Constraints

- **New Architecture is enabled** (`newArchEnabled: true`). Native packages must support it.
- **Android minSdkVersion is 26** (required by `react-native-aes-gcm-crypto`), set in both `app.json > android.minSdkVersion` and the `expo-build-properties` plugin.
- **iOS OpenSSL fix not yet applied** — before running `npx expo run:ios`, add `extraPods` for `OpenSSL-Universal` in `app.json` under the `expo-build-properties` plugin (version `3.3.2000` for Xcode 16, `3.1.5004` for Xcode 15).
- **`.env` is gitignored but was previously committed** — it has been removed from tracking (`git rm --cached`), but old secrets remain in git history until that history is rewritten.
- **Verify after any dependency change** with `npx expo export --platform android`, which catches resolution failures that `tsc` cannot.
