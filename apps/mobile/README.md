# Bookmark mobile

iOS app built with Expo Router and SwiftUI through `@expo/ui`. It reads and saves everything through `apps/server`, using the same account as the web app.

Start Postgres and `apps/server` first. Then, from this folder:

```bash
cp .env.example .env.local   # once, then set the address of the media bucket
pnpm start
```

In development the app calls port 7000 on the computer running Expo, so the iPhone has to be on the same network. Set `EXPO_PUBLIC_API_URL` in `.env.local` to use a deployed server instead.

Types for the API come from the built declarations of the server. Run `pnpm --filter server check-types` before typechecking this app, and again after changing the server.

Scan the QR code with an iPhone to open the app in Expo Go.

| Folder | Holds |
| --- | --- |
| `src/app` | Screens, sheets and navigators |
| `src/components` | Shared UI |
| `src/data` | Server client, sign-in, queries and saves, and on-device choices |
