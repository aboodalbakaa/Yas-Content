# Mobile App Build Guide (For Developers)

This project uses **Capacitor** to wrap the Next.js web application into native iOS and Android apps.

## Prerequisites
-   **iOS**: Requires a Mac with **Xcode** installed.
-   **Android**: Requires **Android Studio** installed.

## Step 1: Deploy the Web App
Before building the mobile app for the Store, the website must be live on the internet (not just localhost).
1.  Deploy the code to a host like **Vercel** or **Netlify**.
2.  Copy the production URL (e.g., `https://yas-content.vercel.app`).

## Step 2: Configure Capacitor
Open `capacitor.config.ts` in this project and update the `url` field:

```typescript
server: {
  url: 'https://YOUR-DEPLOYED-URL.com', // <--- Update this!
  cleartext: true
}
```

## Step 3: Update Native Projects
Run this command in the terminal to copy the settings to the native projects:
```bash
npx cap sync
```

## Step 4: Open & Build
### iOS (iPhone)
1.  Run: `npx cap open ios`
2.  Xcode will open.
3.  Connect an iPhone or select a Simulator.
4.  Click the "Play" button to run.
5.  **To Submit**: Go to Product > Archive to verify and upload to App Store Connect.

### Android
1.  Run: `npx cap open android`
2.  Android Studio will open.
3.  Connect a phone or Emulator.
4.  Click the "Play" button to run.
5.  **To Submit**: Go to Build > Generate Signed Bundle / APK.
