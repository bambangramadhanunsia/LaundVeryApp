/* eslint-disable react/no-unstable-nested-components */
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../../screens/customer/HomeScreen';
import OrdersScreen from './OrdersScreen';
import CreateOrderScreen from './CreateOrderScreen';
import ProfileScreen from './ProfileScreen';
import AppIcon from '../../components/AppIcon';
import { colors } from '../../constants';

const Tab = createBottomTabNavigator();

const CustomerTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        tabBarStyle: {
          height: 68,
          paddingTop: 6,
          paddingBottom: 8,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          backgroundColor: colors.surface,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Beranda',
          tabBarIcon: ({ color, size }) => (
            <AppIcon name="home-variant-outline" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="Orders"
        component={OrdersScreen}
        options={{
          title: 'Pesanan',
          tabBarIcon: ({ color, size }) => (
            <AppIcon name="clipboard-text-outline" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="CreateOrder"
        component={CreateOrderScreen}
        options={{
          title: 'Buat Order',
          tabBarIcon: ({ color, size }) => (
            <AppIcon name="plus-circle-outline" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profil',
          tabBarIcon: ({ color, size }) => (
            <AppIcon name="account-outline" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default CustomerTabNavigator;
