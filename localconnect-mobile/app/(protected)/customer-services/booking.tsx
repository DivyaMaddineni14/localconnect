import { Text } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { getBooking } from '@/features/customer-services/catalog'
import { Action, Card, Screen, styles } from '@/features/customer-services/ui'

export default function BookingDetailsScreen() {
  const router = useRouter()
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>()
  const booking = getBooking(bookingId)

  return (
    <Screen footer={<Action label="View bookings" onPress={() => router.replace('/(protected)/customer/bookings')} />}>
      {!booking ? <Text style={styles.heading}>Booking unavailable</Text> : <>
        <Text style={styles.title}>{booking.offering.service.name}</Text>
        <Card>
          <Text style={styles.status}>Pending provider response</Text>
          <Text style={styles.body}>{booking.offering.provider}</Text>
          <Text style={styles.body}>{booking.slot.label}</Text>
          <Text style={styles.body}>{booking.address}, {booking.location}</Text>
          {booking.notes ? <Text style={styles.body}>Notes · {booking.notes}</Text> : null}
          <Text style={styles.price}>Estimated from ₹{booking.offering.startingPrice}</Text>
        </Card>
      </>}
    </Screen>
  )
}