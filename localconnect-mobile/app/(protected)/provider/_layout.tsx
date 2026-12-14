import { Redirect, Tabs } from 'expo-router';
import { TabBarButton } from '@/components/common/TabBarButton';
import { TabBarIcon } from '@/components/common/TabBarIcon';
import { useAuthStore } from '@/store/auth-store';
import { colors } from '@/theme';

export default function ProviderLayout() {
  const role = useAuthStore((state) => state.user?.role);
  if (role !== 'PROVIDER') return <Redirect href="/(protected)/customer/home" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brand,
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
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size, focused }) => (
            <TabBarIcon name="grid" focused={focused} size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="services"
        options={{
          title: 'Services',
          tabBarIcon: ({ color, size, focused }) => (
            <TabBarIcon name="briefcase" focused={focused} size={size} color={color as string} />
          ),
        }}
      />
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
        name="create-service"
        options={{
          tabBarButton: () => null,
          tabBarItemStyle: { display: 'none' },
          tabBarStyle: { display: 'none' },
        }}
      />
      <Tabs.Screen
        name="service/[id]"
        options={{
          tabBarButton: () => null,
          tabBarItemStyle: { display: 'none' },
          tabBarStyle: { display: 'none' },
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
    </Tabs>
  );
}
