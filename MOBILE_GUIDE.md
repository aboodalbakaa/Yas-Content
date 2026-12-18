# Mobile shell

The iOS and Android projects wrap the deployed YAS Influencer site. `appId` stays `com.yascontent.platform`.

## URL

`capacitor.config.ts` reads `CAP_SERVER_URL` when `npx cap sync` runs. It does not default to localhost.

- Android emulator, local web server: `CAP_SERVER_URL=http://10.0.2.2:3000`
- iOS simulator: `CAP_SERVER_URL=http://localhost:3000`
- Store / TestFlight build: `CAP_SERVER_URL=https://your-production-host`

`cleartext` is enabled only for `http://` URLs. Release sync fails unless the URL is https:

```bash
CAP_RELEASE=true CAP_SERVER_URL=https://your-production-host npm run cap:sync
```

`webDir` is `capacitor-shell`, an offline page the WebView shows when the server cannot be reached.

## Auth

The WebView loads the app origin, so the Better Auth session cookie is first-party. No custom URL scheme is required for sign-in.

## Store checklist

- Account deletion is in the influencer Settings screen and calls `DELETE /api/me`.
- Privacy policy: `/privacy`.
- External product links open with `target="_blank"`.
- Safe areas and a bottom tab bar are built into the influencer UI.
- Bump the Android `versionCode` and the iOS `CFBundleVersion` before each upload.
- Android: signed AAB to an internal testing track. iOS: Xcode archive to TestFlight.
