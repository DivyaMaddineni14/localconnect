import { Redirect } from 'expo-router';
import { useAuthStore } from '@/store/auth-store';

export default function Index() {
  const user = useAuthStore((state) => state.user);
  const isHydrated = useAuthStore((state) => state.isHydrated);

  if (!isHydrated) return null;
  if (!user) return <Redirect href="/(auth)/login" />;
  if (user.role === 'PROVIDER') return <Redirect href="/(protected)/provider/dashboard" />;
  return <Redirect href="/(protected)/customer/home" />;
}
