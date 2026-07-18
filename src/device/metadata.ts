import { Dimensions, Platform } from 'react-native';
import Constants from 'expo-constants';
import { DeviceMetadata } from '../domain/types';

export function collectDeviceMetadata(): DeviceMetadata {
  const window = Dimensions.get('window');
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const locale =
    Intl.DateTimeFormat().resolvedOptions().locale ||
    (typeof navigator !== 'undefined' ? navigator.language : 'en-US');
  return {
    platform:
      Platform.OS === 'ios' || Platform.OS === 'android' || Platform.OS === 'web'
        ? Platform.OS
        : 'unknown',
    osVersion: String(Platform.Version ?? 'unknown'),
    appVersion: Constants.expoConfig?.version ?? '0.1.0',
    screenWidth: Math.round(window.width),
    screenHeight: Math.round(window.height),
    timezone,
    locale
  };
}
