import { useCallback, useEffect, useState } from 'react';

import useNotificationPermission from './useNotificationPermission';
import firebase from '@/firebase';
const useDeviceToken = () => {
  const permission = useNotificationPermission();
  const [token, setToken] = useState<string | null>(null);
  const prepare = useCallback(async () => {
    if (permission.status !== 'granted') {
      console.warn('Notification permission not granted, cannot fetch FCM token');
      return;
    }
    try {
      const fcm = await firebase.getDevicePushToken();
      const apiUrl = process.env.EXPO_PUBLIC_API_URL;
      const idToken = await firebase.auth().currentUser?.getIdToken();

      if (apiUrl && idToken) {
        console.log(`Calling ${apiUrl}/device-token/register`);
        await fetch(`${apiUrl}/device-token/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({ token: fcm }),
        })
          .then(() => console.log('Registered!'))
          .catch((e) => {
            console.warn('Failed to register device token with backend:', e);
          });
      }

      console.debug('FCM token:', fcm);
      setToken(fcm);
    } catch (e) {
      console.warn('FCM init failed:', e);
    }
  }, [permission]);

  useEffect(() => {
    void prepare().catch((err) => console.debug('Failed to prepare FCM', err));
    return firebase.onTokenRefresh(setToken);
  }, [prepare]);

  return token;
};

export default useDeviceToken;
