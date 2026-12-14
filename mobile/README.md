# Ayoj Mobile (React Native + Expo)

Cross-platform iOS and Android mobile app for **Ayoj Marketplace**, built with React Native, Expo Router, and TypeScript, and ready for testing with **Expo Go**.

## Prerequisites

- Node.js `>= 20`
- **Expo Go** installed on your iOS or Android device (or Xcode iOS Simulator / Android Studio Emulator)
- Ayoj Rails backend running on port `3001` (optional for UI preview; required for live data & auth)

## Getting Started

```bash
cd mobile
npm install
npx expo start
```

Then:
- **iOS / Android physical device**: Scan the QR code with **Expo Go** (Android) or the Camera app (iOS).
- **iOS Simulator**: Press `i` in the terminal (`npm run ios`).
- **Android Emulator**: Press `a` in the terminal (`npm run android`).

## Connecting to the Rails Backend

By default, `src/services/api.ts` resolves the Rails API URL automatically:
- **Expo Go on a physical device**: Uses your dev machine's LAN IP on port `3001` (e.g. `http://192.168.1.x:3001`).
- **Android Emulator**: Uses `http://10.0.2.2:3001`.
- **iOS Simulator**: Uses `http://localhost:3001`.

To override this explicitly, copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL`:

```bash
cp .env.example .env
```

## Project Structure

- `src/app/_layout.tsx` — Root Stack navigator and `AuthProvider`
- `src/app/(tabs)/` — Bottom tab navigation (`Home`, `Explore`, `Bookings`, `Profile`)
- `src/app/auth/` — `login.tsx` and `register.tsx` modals
- `src/app/vendor/[id].tsx` — Partner detail & services view
- `src/services/api.ts` — Axios client wired to Ayoj Rails endpoints
- `src/services/tokenStorage.ts` — `expo-secure-store` JWT persistence
- `src/constants/theme.ts` — Ayoj design tokens (light & dark mode)
