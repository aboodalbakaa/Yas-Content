import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.yascontent.platform',
  appName: 'Yas Content',
  webDir: 'public', // Using 'public' instead of 'out' as placeholder since we use server.url
  server: {
    // REPLACE with your production URL (e.g., https://your-project.vercel.app)
    // For local testing on Android Emulator use: http://10.0.2.2:3000
    // For local testing on iOS Simulator use: http://localhost:3000
    url: 'http://localhost:3000',
    cleartext: true
  }
};

export default config;
