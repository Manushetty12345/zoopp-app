import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

export type RootStackParamList = {
  Splash: undefined;
  Auth: undefined;
  Main: undefined;
  Lock: undefined;
  Notifications: undefined;
};

export type AuthStackParamList = {
  Intro: undefined;
  Language: undefined;
  Login: undefined;
  Otp: { mobileNumber: string };
  BusinessKyc: undefined;
  PrivacyConsent: undefined;
  AppSecurity: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Book: undefined;
  Shipments: undefined;
  Analytics: undefined;
  Account: undefined;
};

export type BookingStackParamList = {
  BookingWizard: undefined;
  FindingVehicle: undefined;
  BookingConfirmed: undefined;
};

export type ShipmentsStackParamList = {
  MyConsignments: undefined;
  ShipmentDetail?: { bookingId: string };
  TrackLive?: { bookingId?: string };
  Tracking?: { bookingId?: string };
  ConsigneeShare?: { bookingId?: string };
  Claims: undefined;
  DeliveryProof?: { bookingId: string };
  RateTrip?: { bookingId: string };
  TemperatureAnalytics?: { bookingId: string };
  DocumentsVault?: { bookingId?: string; initialCategory?: string };
  AutoLR?: { bookingId?: string };
};

export type AccountStackParamList = {
  AccountSettings: undefined;
  DataRights: undefined;
  Notifications: undefined;
  SavedAddresses: undefined;
  Contracts: undefined;
  Support: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type MainTabScreenProps<T extends keyof MainTabParamList> =
  BottomTabScreenProps<MainTabParamList, T>;
