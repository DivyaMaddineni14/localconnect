import { useCallback, useState } from 'react'
import { Text } from 'react-native'
import { useFocusEffect, useRouter } from 'expo-router'
import { listBookings } from '@/features/customer-services/catalog'
import { Action, Card, Screen, styles } from '@/features/customer-services/ui'

export default function CustomerBookingsScreen() {
  const router = useRouter()
  const [bookings, setBookings] = useState(listBookings)
  useFocusEffect(useCallback(() => { setBookings(listBookings()) }, []))

  return (
    <Screen>
      <Text style={styles.title}>Your bookings</Text>
      {bookings.length === 0 && <Text style={styles.body}>Your service requests will appear here.</Text>}
      {bookings.map(booking => <Card key={booking.id}>
        <Text style={styles.heading}>{booking.offering.service.name}</Text>
        <Text style={styles.body}>{booking.offering.provider} · {booking.slot.label}</Text>
        <Text style={styles.status}>Pending provider response</Text>
        <Action label="View booking" secondary onPress={() => router.push({
          pathname: '/customer-services/booking', params: { bookingId: booking.id },
        })} />
      </Card>)}
    </Screen>
  )
}
