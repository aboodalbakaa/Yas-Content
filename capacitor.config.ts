import type { CapacitorConfig } from "@capacitor/cli";

const serverUrl = process.env.CAP_SERVER_URL;
const isHttp = serverUrl?.startsWith("http://") ?? false;

const config: CapacitorConfig = {
  appId: "com.yascontent.platform",
  appName: "YAS Influencer",
  webDir: "capacitor-shell",
  ...(serverUrl
    ? {
        server: {
          url: serverUrl,
          cleartext: isHttp,
          allowNavigation: [new URL(serverUrl).host],
        },
      }
    : {}),
  android: { allowMixedContent: false },
  ios: { contentInset: "always" },
};

export default config;
