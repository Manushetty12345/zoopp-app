import { Platform, Alert } from 'react-native';

let notifee: any = null;
try {
  notifee = require('@notifee/react-native').default;
} catch {}

export const notifications = {
  async init() {
    if (!notifee) return;
    try {
      await notifee.requestPermission();
      if (Platform.OS === 'android') {
        await notifee.createChannel({
          id: 'zoopp_otp',
          name: 'Zoopp OTP & Security',
          importance: 4, // HIGH
        });
        await notifee.createChannel({
          id: 'zoopp_tracking',
          name: 'Zoopp Live Fleet & Cold Chain',
          importance: 3, // DEFAULT
        });
      }
    } catch {}
  },

  async showOtpNotification(otp: string) {
    if (notifee) {
      try {
        await notifee.displayNotification({
          title: '🔐 Zoopp Security OTP',
          body: `Your Zoopp verification code is ${otp}. Valid for 10 minutes. Do not share with anyone.`,
          android: {
            channelId: 'zoopp_otp',
            smallIcon: 'ic_launcher',
            pressAction: { id: 'default' },
          },
        });
        return;
      } catch {}
    }
    // Fallback in-app alert banner
    Alert.alert('🔐 Zoopp Security OTP', `Your code is ${otp}. Valid for 10 minutes.`);
  },

  async showColdChainAlert(title: string, message: string) {
    if (notifee) {
      try {
        await notifee.displayNotification({
          title,
          body: message,
          android: {
            channelId: 'zoopp_tracking',
            smallIcon: 'ic_launcher',
            pressAction: { id: 'default' },
          },
        });
        return;
      } catch {}
    }
    Alert.alert(title, message);
  },
};
