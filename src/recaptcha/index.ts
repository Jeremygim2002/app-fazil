import { Recaptcha } from '@google-cloud/recaptcha-enterprise-react-native';
import { Platform } from 'react-native';
import { RecaptchaAction } from '@google-cloud/recaptcha-enterprise-react-native';

export const getRecaptchaToken = async (action: string): Promise<string> => {
  const siteKey = Platform.select({
    android: process.env.EXPO_PUBLIC_RECAPTCHA_ANDROID_KEY,
    ios: process.env.EXPO_PUBLIC_RECAPTCHA_IOS_KEY,
  });

  if (!siteKey) {
    throw new Error(`Missing Recaptcha site key for ${Platform.OS}`);
  }

  const client = await Recaptcha.fetchClient(siteKey);
  return await client.execute(RecaptchaAction.custom(action));
};
