import LocationPicker, { useServiceCity } from '@/features/customer-services/LocationPicker'
import { Text } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { categories, services } from '@/features/customer-services/catalog'
import { Action, Card, Screen, styles } from '@/features/customer-services/ui'

export default function CategoryServicesScreen() {
  const router = useRouter()
  const { categoryId, location: initialLocation } = useLocalSearchParams<{ categoryId: string; location?: string }>()
  const location = useServiceCity(initialLocation)
  const category = categories.find(item => item.id === categoryId)
  if (!category) return <Screen><Text style={styles.heading}>Category unavailable</Text></Screen>

  return (
    <Screen>
      <Text style={styles.title}>{category.name}</Text>
      <LocationPicker city={location} />
      <Text style={styles.heading}>Choose a service</Text>
      {services.filter(service => service.categoryId === category.id).map(service => (
        <Card key={service.id}>
          <Action label={service.name + '  ›'} secondary onPress={() => router.push({
            pathname: '/customer-services/providers', params: { serviceId: service.id, location },
          })} />
        </Card>
      ))}
    </Screen>
  )
}

