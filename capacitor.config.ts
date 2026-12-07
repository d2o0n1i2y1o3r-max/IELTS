import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ielts3000.app',
  appName: 'IELTS 3000',
  webDir: 'public',
  server: {
    url: 'https://ielts-3000-sigma.vercel.app',
    cleartext: false
  }
};

export default config;
