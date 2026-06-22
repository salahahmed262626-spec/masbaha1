import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'مسبحة',
  slug: 'misbaha',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'dark',
  splash: {
    backgroundColor: '#0F1419',
  },
  assetBundlePatterns: ['**/*'],
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.misbaha.app',
  },
  android: {
    adaptiveIcon: {
      backgroundColor: '#0F1419',
    },
    package: 'com.misbaha.app',
    versionCode: 1,
  },
  plugins: [
    'expo-router',
    'expo-sqlite',
    [
      'expo-notifications',
      {
        icon: './assets/notification-icon.png',
        color: '#58A6FF',
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    router: {
      origin: false,
    },
  },
};

export default config;
