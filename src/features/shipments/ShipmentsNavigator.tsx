import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ShipmentsStackParamList } from '../../navigation/types';
import MyConsignmentsScreen from './screens/MyConsignmentsScreen';
import ShipmentDetailScreen from './screens/ShipmentDetailScreen';
import TrackLiveScreen from './screens/TrackLiveScreen';
import ConsigneeShareScreen from './screens/ConsigneeShareScreen';
import ClaimsScreen from './screens/ClaimsScreen';
import TemperatureAnalyticsScreen from './screens/TemperatureAnalyticsScreen';
import DocumentsVaultScreen from './screens/DocumentsVaultScreen';
import RateTripScreen from './screens/RateTripScreen';

const Stack = createNativeStackNavigator<ShipmentsStackParamList>();

export default function ShipmentsNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="MyConsignments"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="MyConsignments" component={MyConsignmentsScreen} />
      <Stack.Screen name="ShipmentDetail" component={ShipmentDetailScreen} />
      <Stack.Screen name="TrackLive" component={TrackLiveScreen} />
      <Stack.Screen name="Tracking" component={TrackLiveScreen} />
      <Stack.Screen name="ConsigneeShare" component={ConsigneeShareScreen} />
      <Stack.Screen name="Claims" component={ClaimsScreen} />
      <Stack.Screen name="TemperatureAnalytics" component={TemperatureAnalyticsScreen} />
      <Stack.Screen name="DocumentsVault" component={DocumentsVaultScreen} />
      <Stack.Screen name="AutoLR" component={DocumentsVaultScreen} />
      <Stack.Screen name="RateTrip" component={RateTripScreen} />
    </Stack.Navigator>
  );
}
