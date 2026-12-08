import { Stack } from 'expo-router'
import { colors } from '@/theme'

export default function CustomerServicesLayout() {
  return (
    <Stack screenOptions={{ headerTintColor: colors.brand, headerShadowVisible: false }}>
      <Stack.Screen name="category" options={{ title: 'Category' }} />
      <Stack.Screen name="providers" options={{ title: 'Find a provider' }} />
      <Stack.Screen name="service" options={{ title: 'Service details' }} />
      <Stack.Screen name="service-details" options={{ headerShown: false }} />
      <Stack.Screen name="offer-details" options={{ headerShown: false }} />
      <Stack.Screen name="request" options={{ title: 'Request booking' }} />
      <Stack.Screen name="booking" options={{ title: 'Booking details' }} />
      <Stack.Screen name="booking-details" options={{ headerShown: false }} />
      <Stack.Screen name="bookings" options={{ title: 'Bookings' }} />
    </Stack>
  )
}