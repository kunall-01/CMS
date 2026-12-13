# StandUp mobile (Flutter)

Sign in, see today's tasks, move them between statuses and post your stand-up.

Stack: Flutter + GetX (state, routes, bindings) + dio. Sign-in goes through the
backend's Better Auth (email + password, or Google ID token). No Firebase.

## Run it

The repo holds only `lib/`, `pubspec.yaml` and config. Generate the platform folders once:

```bash
cd apps/mobile
flutter create . --platforms=android,ios --project-name standup_mobile
cp .env.example .env          # set API_BASE_URL (and GOOGLE_SERVER_CLIENT_ID if you use Google)
flutter pub get
flutter run
```

- Android emulator: `API_BASE_URL=http://10.0.2.2:4000` (already the default).
- iOS simulator: `API_BASE_URL=http://localhost:4000`.
- Real phone: your computer's LAN IP, e.g. `http://192.168.1.20:4000`.

Android blocks plain `http://` by default. For local development add
`android:usesCleartextTraffic="true"` to the `<application>` tag in
`android/app/src/main/AndroidManifest.xml`.

Demo accounts (from the backend seed, password `Password123!`):
`dev1@standup.dev` (member), `sm@standup.dev` (scrum master).

## Google sign-in

1. In Google Cloud create an **Android** OAuth client (package `com.example.standup_mobile`
   and your debug SHA-1) and use the existing **Web** client from the backend setup.
2. Put the Web client id in `.env` as `GOOGLE_SERVER_CLIENT_ID`. It must equal the backend's
   `GOOGLE_CLIENT_ID`: Better Auth checks the ID token was issued for it.
3. The app sends the Google ID token to `POST /api/auth/sign-in/social`. Sign-in still only
   works for emails that were invited.

## How it talks to the API

- Every request goes to the API gateway and carries `Origin: standup://app`
  (listed in the backend's `TRUSTED_ORIGINS`).
- After sign-in the gateway returns the session token in the `set-auth-token` header.
  The dio interceptor saves it in secure storage and sends `Authorization: Bearer <token>` after that.
- A 401 clears the token and returns to the login screen.
- The server decides which status moves are allowed (`allowedStatuses` on each task);
  the app only offers those.

## Structure

```
lib/
├── main.dart
└── app/
    ├── bindings/            initial_binding + one binding per route
    ├── routes/app_routes.dart
    ├── data/
    │   ├── models/          auth, task, team, standup
    │   ├── repositories/    auth, task, team, standup
    │   └── services/standup_api/standup_api_service.dart   (dio client)
    ├── services/google/     Google Sign-In wrapper
    ├── features/
    │   ├── auth/            splash + login
    │   ├── tasks/           today's tasks
    │   └── standup/         post stand-up
    └── utils/               constants, exceptions, formatters, helper,
                             localization, storage, theme, validators, widgets
```

Layering: screen → controller → repository → service. Screens never call dio directly.
