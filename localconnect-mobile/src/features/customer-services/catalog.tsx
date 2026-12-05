export const categories = [
  { id: 'plumbing', name: 'Plumbing', jobs: ['Tap repair', 'Leak repair', 'Drain cleaning'], providers: ['Spark Plumbing', 'QuickFix Plumbing'] },
  { id: 'electrical', name: 'Electrical', jobs: ['Switch repair', 'Fan installation'], providers: ['Bright Electrical'] },
  { id: 'cleaning', name: 'Cleaning', jobs: ['Home cleaning', 'Bathroom cleaning'], providers: ['Fresh Home Cleaning'] },
  { id: 'repairs', name: 'Repairs', jobs: ['Door lock repair', 'Window repair'], providers: ['Quick Home Repairs'] },
  { id: 'painting', name: 'Painting', jobs: ['Interior painting', 'Exterior painting'], providers: ['Colour Works'] },
  { id: 'carpentry', name: 'Carpentry', jobs: ['Furniture assembly', 'Cabinet repair'], providers: ['Local Woodworks'] },
  { id: 'gardening', name: 'Gardening', jobs: ['Lawn mowing', 'Garden maintenance'], providers: ['Green Garden Care'] },
  { id: 'beauty-salon', name: 'Beauty & Salon', jobs: ['Haircut', 'Facial'], providers: ['Home Salon Studio'] },
  { id: 'appliances', name: 'Appliances', jobs: ['AC repair', 'Washing machine repair'], providers: ['CoolCare Services'] },
  { id: 'pest-control', name: 'Pest Control', jobs: ['Cockroach treatment', 'Ant treatment'], providers: ['Safe Pest Care'] },
  { id: 'tutoring', name: 'Tutoring', jobs: ['Math tutoring', 'English tutoring'], providers: ['Local Learning Studio'] },
  { id: 'fitness', name: 'Fitness', jobs: ['Personal training', 'Yoga session'], providers: ['Active Fitness'] },
]

export const locations = ['Kurnool', 'Nandyal']

export const services = categories.flatMap(category =>
  category.jobs.map((name, index) => ({
    id: category.id + '-' + (index + 1),
    categoryId: category.id,
    name,
    description: name === 'Tap repair'
      ? 'Inspect and repair a leaking tap. Replacement parts are priced separately.'
      : 'The provider will confirm the work required and any additional charges.',
  })),
)

const featuredProviders: Record<string, { price: number; rating: number }> = {
  'Spark Plumbing': { price: 199, rating: 4.7 },
  'Bright Electrical': { price: 299, rating: 4.9 },
  'CoolCare Services': { price: 499, rating: 4.8 },
}

export const offerings = services.flatMap(service => {
  const category = categories.find(item => item.id === service.categoryId)
  return (category?.providers ?? []).map((provider, index) => ({
    id: service.id + '-provider-' + (index + 1),
    service,
    provider,
    rating: featuredProviders[provider]?.rating ?? (index === 0 ? 4.8 : 4.6),
    startingPrice: featuredProviders[provider]?.price ?? (index === 0 ? 299 : 349),
    locations: index === 0 ? ['Kurnool'] : ['Kurnool', 'Nandyal'],
  }))
})

export type Offering = (typeof offerings)[number]

export function getSlots() {
  const formatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
  })
  const istToday = Math.floor((Date.now() + 19_800_000) / 86_400_000) * 86_400_000
  return [1, 2, 3].map(offset => {
    const start = new Date(istToday + offset * 86_400_000 + 16_200_000)
    return { id: start.toISOString(), label: formatter.format(start) + ' IST' }
  })
}

export type Booking = {
  id: string
  offering: Offering
  location: string
  address: string
  slot: ReturnType<typeof getSlots>[number]
  notes: string
}

const bookings = new Map<string, Booking>()

export function createBooking(request: Omit<Booking, 'id'>) {
  if (Date.parse(request.slot.id) <= Date.now()) return null
  const key = request.offering.id + ':' + request.slot.id
  if (bookings.has(key)) return null
  const booking = { ...request, id: key }
  bookings.set(key, booking)
  return booking
}

export function getBooking(id: string) {
  return bookings.get(id)
}

export function listBookings() {
  return Array.from(bookings.values()).reverse()
}