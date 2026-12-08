import { Redirect, Tabs } from 'expo-router';
import { TabBarButton } from '@/components/common/TabBarButton';
import { TabBarIcon } from '@/components/common/TabBarIcon';
import { useAuthStore } from '@/store/auth-store';
import { colors } from '@/theme';

export default function CustomerLayout() {
  const role = useAuthStore((state) => state.user?.role);
  if (role !== 'CUSTOMER') return <Redirect href="/(protected)/provider/dashboard" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#EF741D',
        tabBarInactiveTintColor: colors.inactive,
        tabBarButton: (props) => <TabBarButton {...props} />,
        tabBarHideOnKeyboard: true,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
        },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 0,
          elevation: 8,
          shadowColor: colors.text,
          shadowOpacity: 0.08,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: -4 },
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size, focused }) => (
            <TabBarIcon name="home" focused={focused} size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen name="search" options={{ href: null }} />
      <Tabs.Screen
        name="bookings"
        options={{
          title: 'Bookings',
          tabBarIcon: ({ color, size, focused }) => (
            <TabBarIcon name="calendar" focused={focused} size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: 'Saved',
          tabBarIcon: ({ color, size, focused }) => (
            <TabBarIcon name="bookmark" focused={focused} size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size, focused }) => (
            <TabBarIcon name="person" focused={focused} size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen name="service/[id]" options={{ href: null }} />
      <Tabs.Screen name="categories" options={{ href: null }} />
      <Tabs.Screen name="cart" options={{ href: null }} />
      <Tabs.Screen name="provider/[id]" options={{ href: null }} />
    </Tabs>
  );
}
