import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.healthsync.app',
  appName: 'HealthSync',
  webDir: 'dist',
  server: {
    androidScheme: 'http',
    cleartext: true,
    allowNavigation: ['192.168.1.13', 'localhost', '127.0.0.1', '10.210.37.35', '10.88.164.83']
  }
};

export default config;