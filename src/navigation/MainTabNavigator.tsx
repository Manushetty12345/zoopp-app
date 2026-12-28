import React, { useEffect, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  BottomTabBarProps,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MainTabParamList } from './types';
import { colors } from '../theme';
import Icon, { IconName } from '../shared/components/Icon';
import HomeScreen from '../features/home/screens/HomeScreen';
import BookingNavigator from '../features/booking/BookingNavigator';
import ShipmentsNavigator from '../features/shipments/ShipmentsNavigator';
import TemperatureAnalyticsScreen from '../features/shipments/screens/TemperatureAnalyticsScreen';
import AccountSettingsScreen from '../features/account/screens/AccountSettingsScreen';
import ClaimsScreen from '../features/claims/screens/ClaimsScreen';
import DocumentsVaultScreen from '../features/shipments/screens/DocumentsVaultScreen';
import ConsigneeShareScreen from '../features/shipments/screens/ConsigneeShareScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();
const HomeStack = createNativeStackNavigator();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="HomeMain" component={HomeScreen} />
      <HomeStack.Screen name="Claims" component={ClaimsScreen} />
      <HomeStack.Screen name="DocumentsVault" component={DocumentsVaultScreen} />
      <HomeStack.Screen name="ConsigneeShare" component={ConsigneeShareScreen} />
    </HomeStack.Navigator>
  );
}

const TABS: Record<string, { label: string; icon: IconName }> = {
  Home: { label: 'Home', icon: 'home' },
  Shipments: { label: 'Shipments', icon: 'package' },
  Book: { label: 'Book', icon: 'book' },
  Analytics: { label: 'Analytics', icon: 'chart' },
  Account: { label: 'Account', icon: 'user' },
};

const INACTIVE = 'rgba(227,198,245,0.65)';

/** Hide the bar while the keyboard is open (booking forms). */
function useKeyboardVisible() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setVisible(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setVisible(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return visible;
}

function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const keyboardOpen = useKeyboardVisible();
  if (keyboardOpen) return null;

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom + 8, 18) }]}>
      {state.routes.map((route, index) => {
        const tab = TABS[route.name];
        if (!tab) return null;

        const focused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          } else if (focused && !event.defaultPrevented && route.name === 'Shipments') {
            navigation.navigate('Shipments', { screen: 'MyConsignments' });
          } else if (focused && !event.defaultPrevented && route.name === 'Home') {
            navigation.navigate('Home', { screen: 'HomeMain' });
          }
        };

        const iconColor = focused ? colors.accentYellow : INACTIVE;
        const labelColor = focused ? colors.accentYellow : INACTIVE;

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
            accessibilityRole="button"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: focused }}
            style={styles.item}
          >
            {focused && <View style={styles.indicator} />}

            <Icon
              name={tab.icon}
              size={24}
              color={iconColor}
              strokeWidth={focused ? 2.4 : 2}
            />

            <Text
              style={[styles.label, { color: labelColor }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              maxFontSizeMultiplier={1.2}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      sceneContainerStyle={{ backgroundColor: colors.primary }}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={HomeStackNavigator} />
      <Tab.Screen name="Shipments" component={ShipmentsNavigator} />
      <Tab.Screen name="Book" component={BookingNavigator} />
      <Tab.Screen name="Analytics" component={TemperatureAnalyticsScreen} />
      <Tab.Screen name="Account" component={AccountSettingsScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: colors.primary,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    paddingTop: 12,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingTop: 8,
    paddingBottom: 4,
    paddingHorizontal: 2,
    gap: 4,
    position: 'relative',
  },
  indicator: {
    position: 'absolute',
    top: -12,
    width: 32,
    height: 3,
    backgroundColor: colors.accentYellow,
  },
  label: { fontSize: 12, fontWeight: '700', letterSpacing: 0.1, textAlign: 'center', alignSelf: 'stretch' },
});
