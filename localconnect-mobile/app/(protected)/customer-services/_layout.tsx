import { Stack } from 'expo-router'
import { colors } from '@/theme'

export default function CustomerServicesLayout() {
  return (
    <Stack screenOptions={{ headerTintColor: colors.brand, headerShadowVisible: false }}>
      <Stack.Screen name="category" options={{ headerShown: false }} />
      <Stack.Screen name="providers" options={{ headerShown: false }} />
      <Stack.Screen name="service" options={{ headerShown: false }} />
      <Stack.Screen name="service-catalog" options={{ headerShown: false }} />
      <Stack.Screen name="service-details" options={{ headerShown: false }} />
      <Stack.Screen name="deep-cleaning-providers" options={{ headerShown: false }} />
      <Stack.Screen name="deep-cleaning-booking" options={{ headerShown: false }} />
      <Stack.Screen name="deep-cleaning-provider" options={{ headerShown: false }} />
      <Stack.Screen name="checkout" options={{ headerShown: false }} />
      <Stack.Screen name="booking-confirmation" options={{ headerShown: false }} />
      <Stack.Screen name="offer-details" options={{ headerShown: false }} />
      <Stack.Screen name="request" options={{ headerShown: false }} />
      <Stack.Screen name="booking" options={{ title: 'Booking details' }} />
      <Stack.Screen name="booking-details" options={{ headerShown: false }} />
      <Stack.Screen name="bookings" options={{ title: 'Bookings' }} />
    </Stack>
  )
}