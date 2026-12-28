import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';
import IntroScreen from './screens/IntroScreen';
import LanguageScreen from './screens/LanguageScreen';
import LoginScreen from './screens/LoginScreen';
import OtpScreen from './screens/OtpScreen';
import BusinessKycScreen from './screens/BusinessKycScreen';
import PrivacyConsentScreen from './screens/PrivacyConsentScreen';
import AppSecurityScreen from './screens/AppSecurityScreen';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export default function AuthNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Intro"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}>
      <Stack.Screen name="Intro" component={IntroScreen} />
      <Stack.Screen name="Language" component={LanguageScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Otp" component={OtpScreen} />
      <Stack.Screen name="BusinessKyc" component={BusinessKycScreen} />
      <Stack.Screen name="PrivacyConsent" component={PrivacyConsentScreen} />
      <Stack.Screen name="AppSecurity" component={AppSecurityScreen} />
    </Stack.Navigator>
  );
}
