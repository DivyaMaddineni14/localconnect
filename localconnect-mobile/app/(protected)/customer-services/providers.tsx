import LocationPicker, { matchesCity, useServiceCity } from '@/features/customer-services/LocationPicker'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { categories, offerings, services } from '@/features/customer-services/catalog'
import { Action, Card, Screen, styles } from '@/features/customer-services/ui'

export default function ProviderResultsScreen() {
  const router = useRouter()
  const { serviceId, query, location: initialLocation } = useLocalSearchParams<{
    serviceId?: string; query?: string; location?: string
  }>()
  const location = useServiceCity(initialLocation)
  const [sortByPrice, setSortByPrice] = useState(false)
  const [topRatedOnly, setTopRatedOnly] = useState(false)
  const service = services.find(item => item.id === serviceId)
  const searchText = typeof query === 'string' ? query.trim().toLowerCase() : ''
  const matches = offerings.filter(item => {
    const category = categories.find(entry => entry.id === item.service.categoryId)
    const searchable = [item.service.name, item.provider, category?.name].join(' ').toLowerCase()
    return (!serviceId || item.service.id === serviceId) && searchable.includes(searchText)
      && item.locations.some(city => matchesCity(city, location)) && (!topRatedOnly || item.rating >= 4.7)
  }).sort((a, b) => sortByPrice ? a.startingPrice - b.startingPrice : b.rating - a.rating)

  return (
    <Screen>
      <Text style={styles.title}>{service?.name ?? 'Service results'}</Text>
      <LocationPicker city={location} />
      {location ? <>
        <Text style={styles.body}>{matches.length} results in {location}</Text>
        <View style={styles.row}>
          <Action label={sortByPrice ? 'Sort: price' : 'Sort: rating'} secondary onPress={() => setSortByPrice(!sortByPrice)} />
          <Action label={topRatedOnly ? 'Rating: 4.7+' : 'Rating: any'} secondary onPress={() => setTopRatedOnly(!topRatedOnly)} />
        </View>
        {matches.length === 0 && <Card>
          <Text style={styles.heading}>No matching providers</Text>
          <Text style={styles.body}>Try another location or reset the rating filter.</Text>
          {topRatedOnly && <Action label="Reset rating filter" secondary onPress={() => setTopRatedOnly(false)} />}
        </Card>}
        {matches.map(item => (
          <Card key={item.id}>
            <Text style={styles.heading}>{item.provider}</Text>
            <Text style={styles.body}>{item.service.name}</Text>
            <Text style={styles.rating}>{item.rating.toFixed(1)} ★</Text>
            <Text style={styles.price}>From ₹{item.startingPrice}</Text>
            <Action label="View details" secondary onPress={() => router.push({
              pathname: '/customer-services/service',
              params: {
                offeringId: item.id,
                location: item.locations.find(city => matchesCity(city, location)) ?? location,
              },
            })} />
          </Card>
        ))}
      </> : null}
    </Screen>
  )
}