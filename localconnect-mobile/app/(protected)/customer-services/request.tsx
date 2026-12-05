import { useRef, useState } from 'react'
import { KeyboardAvoidingView, Platform, Text, TextInput } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { createBooking, getSlots, offerings } from '@/features/customer-services/catalog'
import { Action, Card, Screen, styles } from '@/features/customer-services/ui'

export default function RequestBookingScreen() {
  const router = useRouter()
  const { offeringId, location } = useLocalSearchParams<{ offeringId: string; location: string }>()
  const offering = offerings.find(item => item.id === offeringId && item.locations.includes(location))
  const [slots, setSlots] = useState(getSlots)
  const [slotId, setSlotId] = useState('')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const submitted = useRef(false)

  if (!offering) return <Screen><Text style={styles.heading}>Service unavailable at this location</Text></Screen>
  const selectedOffering = offering

  function submit() {
    if (submitted.current) return
    const slot = slots.find(item => item.id === slotId)
    if (!address.trim() || !slot) {
      setError('Enter a service address and choose a time.')
      return
    }
    const booking = createBooking({ offering: selectedOffering, location, address: address.trim(), slot, notes: notes.trim() })
    if (!booking) {
      setSlots(getSlots())
      setSlotId('')
      setError('That time is no longer available. Choose another time.')
      return
    }
    submitted.current = true
    router.replace({ pathname: '/customer-services/booking', params: { bookingId: booking.id } })
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={88}>
      <Screen footer={<>
        <Text style={styles.price}>Estimated from ₹{offering.startingPrice}</Text>
        <Action label="Send request" onPress={submit} />
      </>}>
        <Text style={styles.title}>Request booking</Text>
        <Card>
          <Text style={styles.heading}>{offering.service.name}</Text>
          <Text style={styles.body}>{offering.provider}</Text>
        </Card>
        <Text style={styles.heading}>Service address · {location}</Text>
        <TextInput accessibilityLabel="Service address" style={styles.input} value={address}
          onChangeText={setAddress} placeholder="Flat, street and area" placeholderTextColor="#64748B" maxLength={180} />
        <Text style={styles.heading}>Date and time</Text>
        {slots.map(slot => <Action key={slot.id}
          label={slot.id === slotId ? '✓ ' + slot.label : slot.label} secondary={slot.id !== slotId}
          onPress={() => { setSlotId(slot.id); setError('') }} />)}
        <Text style={styles.heading}>Notes (optional)</Text>
        <TextInput accessibilityLabel="Booking notes" style={styles.input} value={notes} onChangeText={setNotes}
          placeholder="What should the provider know?" placeholderTextColor="#64748B" multiline maxLength={500} />
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        <Text style={styles.body}>Demo request. No provider notification or payment is sent.</Text>
      </Screen>
    </KeyboardAvoidingView>
  )
}
