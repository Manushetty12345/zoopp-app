import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BookingWizardScreen from './screens/HiringModelRouteScreen';
import FindingVehicleScreen from './screens/FindingVehicleScreen';
import BookingConfirmedScreen from './screens/BookingConfirmedScreen';

export type BookingStackParamList = {
  BookingWizard: undefined;
  FindingVehicle: { bookingId?: string } | undefined;
  BookingConfirmed: { bookingId?: string } | undefined;
};

const Stack = createNativeStackNavigator<BookingStackParamList>();

export default function BookingNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="BookingWizard" component={BookingWizardScreen} />
      <Stack.Screen name="FindingVehicle" component={FindingVehicleScreen} />
      <Stack.Screen name="BookingConfirmed" component={BookingConfirmedScreen} />
    </Stack.Navigator>
  );
}
