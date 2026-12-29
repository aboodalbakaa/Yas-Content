---
name: mobile-release
description: Steps for mobile release in the YAS Influencer app.
---
# Mobile Release
1. Set `CAP_SERVER_URL` to the https production origin.
2. `CAP_RELEASE=true npm run cap:sync`.
3. Bump Android versionCode and iOS CFBundleVersion.
4. Build a signed AAB and an Xcode archive for internal testing.
