import { getProviderDirectoryEntry } from './provider-directory';

export const categories = [
  { id: 'plumbing', name: 'Plumbing Services', jobs: ['Plumbing', 'Tap Repair', 'Leak Repair', 'Drain Cleaning', 'Pipe Repair', 'Bathroom Plumbing', 'Water Tank Cleaning'], providers: ['Spark Plumbing', 'QuickFix Plumbing'] },
  { id: 'electrical', name: 'Electrical Services', jobs: ['Electrician', 'Switch Repair', 'Fan Repair', 'Fan Installation', 'Electrical Wiring', 'Light Installation', 'Inverter Installation'], providers: ['Bright Electrical'] },
  { id: 'cleaning', name: 'Home Cleaning', jobs: ['Home Cleaning', 'Deep Cleaning', 'Bathroom Cleaning', 'Kitchen Cleaning', 'Sofa Cleaning'], providers: ['CleanPro Services', 'HomeShine Experts', 'QuickClean Hub', 'Sparkle Home Care', 'Fresh Home Experts'] },
  { id: 'beauty-salon', name: 'Beauty & Salon', jobs: ['Salon at Home', 'Haircut at Home', 'Hair Spa', 'Facial', 'Bridal Makeup', 'Manicure & Pedicure'], providers: ['Glamour At Home', 'Salon at Home Experts'] },
  { id: 'repairs', name: 'Repairs', jobs: ['Door Lock Repair', 'Window Repair', 'Home Repairs'], providers: ['Quick Home Repairs'] },
  { id: 'painting', name: 'Painting & Construction', jobs: ['Interior Painting', 'Exterior Painting', 'Home Painting', 'Wall Painting', 'Waterproofing', 'Tile Installation', 'Home Renovation'], providers: ['Colour Works'] },
  { id: 'carpentry', name: 'Carpentry & Furniture', jobs: ['Furniture Assembly', 'Furniture Repair', 'Door Repair', 'Cabinet Repair', 'Modular Kitchen Repair'], providers: ['Local Woodworks'] },
  { id: 'gardening', name: 'Outdoor & Garden', jobs: ['Lawn Mowing', 'Gardening', 'Lawn Maintenance', 'Tree Trimming', 'Swimming Pool Cleaning'], providers: ['Green Garden Care', 'AquaCare Pool Services'] },
  { id: 'appliances', name: 'AC & Appliances', jobs: ['AC Repair', 'AC Installation', 'Refrigerator Repair', 'Washing Machine Repair', 'TV Repair'], providers: ['CoolCare Services'] },
  { id: 'pest-control', name: 'Pest Control', jobs: ['Cockroach Treatment', 'Ant Treatment', 'Pest Control'], providers: ['Safe Pest Care'] },
  { id: 'tutoring', name: 'Tutoring', jobs: ['Math Tutoring', 'English Tutoring'], providers: ['Local Learning Studio'] },
  { id: 'fitness', name: 'Fitness', jobs: ['Personal Training', 'Yoga Session'], providers: ['Active Fitness'] },
  { id: 'home-services', name: 'Other Home Services', jobs: ['Home Shifting', 'Packers & Movers', 'Water Purifier Service', 'Locksmith', 'New Home Construction'], providers: ['Local Home Experts'] },
]

export const locations = ['Kurnool', 'Nandyal']

const descriptions: Record<string, string> = {
  'Tap Repair': 'Repair dripping taps, replace worn washers and check water pressure at the fixture.',
  'Leak Repair': 'Locate household pipe leaks and repair the affected connection or fitting.',
  'Drain Cleaning': 'Clear slow or blocked household drains and check water flow after cleaning.',
  'Pipe Repair': 'Inspect and repair damaged household water pipes and their fittings.',
  'Bathroom Plumbing': 'Service bathroom taps, drains and plumbing fixtures in one visit.',
  'Water Tank Cleaning': 'Clean and inspect the household water tank to remove sediment and buildup.',
  Plumbing: 'Book a local plumber for household plumbing inspections and repairs.',
  Electrician: 'Book a qualified electrician for home electrical work and repairs.',
  'Switch Repair': 'Diagnose and repair faulty electrical switches and wall plates.',
  'Fan Repair': 'Inspect fan wiring, motor and controls, then repair common operating issues.',
  'Fan Installation': 'Install and safely connect a ceiling or wall fan at your home.',
  'Electrical Wiring': 'Inspect or install household wiring and test the connected circuits.',
  'Light Installation': 'Install and connect indoor or outdoor light fixtures.',
  'Inverter Installation': 'Install a home inverter and check the battery and electrical connections.',
  'Home Cleaning': 'Routine home cleaning for living areas, bedrooms, floors and surfaces.',
  'Deep Cleaning': 'Detailed cleaning of the home with extra attention to kitchens, bathrooms and hard-to-reach areas.',
  'Bathroom Cleaning': 'Scrub and sanitize bathroom fixtures, tiles, floors and wash areas.',
  'Kitchen Cleaning': 'Degrease kitchen counters, cabinets, tiles and frequently used surfaces.',
  'Sofa Cleaning': 'Vacuum and clean sofa upholstery using a suitable fabric-care method.',
  'Salon at Home': 'Book a trained salon professional for convenient beauty services at home.',
  'Haircut at Home': 'Choose an at-home haircut service with tools and styling suited to your needs.',
  'Hair Spa': 'At-home hair spa treatment with cleansing, conditioning and a relaxing scalp massage.',
  'Facial': 'A professional facial treatment with skin-care products selected for your service.',
  'Bridal Makeup': 'At-home bridal makeup consultation and application by a trained artist.',
  'Manicure & Pedicure': 'Nail shaping and hand or foot care performed at home.',
  'AC Repair': 'Diagnose cooling, airflow or electrical issues and repair your air conditioner.',
  'AC Installation': 'Install an air conditioner and verify drainage, mounting and operation.',
  'Refrigerator Repair': 'Troubleshoot cooling, unusual noise and common refrigerator faults.',
  'Washing Machine Repair': 'Diagnose washing, draining or spin-cycle issues in your washing machine.',
  'TV Repair': 'Inspect television power, display and connection issues and recommend a repair.',
  'Lawn Mowing': 'Trim and tidy the lawn, with clippings cleared from the serviced area.',
  'Swimming Pool Cleaning': 'Clean the pool surface and check basic water circulation and filter condition.',
  'Cockroach Treatment': 'Target common cockroach hiding areas with a home pest-control treatment.',
  'Ant Treatment': 'Treat ant trails and entry points and advise on prevention after service.',
  'Math Tutoring': 'One-to-one mathematics tutoring tailored to the student’s level and goals.',
  'English Tutoring': 'One-to-one English tutoring focused on communication, reading and writing.',
  'Personal Training': 'A personal trainer plans a home workout around your fitness goals.',
  'Yoga Session': 'A guided yoga session adapted to your experience and available space.',
}

export const services = categories.flatMap(category =>
  category.jobs.map((name, index) => ({
    id: category.id + '-' + (index + 1),
    categoryId: category.id,
    name,
    description: descriptions[name] ?? `A local professional will assess your ${name.toLowerCase()} needs and confirm the work before starting.`,
  })),
)

const serviceBasePrices: Record<string, number> = {
  Plumbing: 199,
  'Tap Repair': 199,
  'Leak Repair': 299,
  'Drain Cleaning': 349,
  'Pipe Repair': 279,
  'Bathroom Plumbing': 449,
  'Water Tank Cleaning': 599,
  'Switch Repair': 199,
  'Fan Repair': 249,
  'Fan Installation': 399,
  'Electrical Wiring': 599,
  'Light Installation': 299,
  'Inverter Installation': 499,
  Electrician: 199,
  'Home Cleaning': 399,
  'Deep Cleaning': 718,
  'Bathroom Cleaning': 299,
  'Kitchen Cleaning': 499,
  'Sofa Cleaning': 399,
  'Salon at Home': 499,
  'Haircut at Home': 199,
  'Hair Spa': 699,
  Facial: 399,
  'Bridal Makeup': 1999,
  'Manicure & Pedicure': 499,
  'AC Repair': 499,
  'AC Installation': 1499,
  'Refrigerator Repair': 599,
  'Washing Machine Repair': 599,
  'TV Repair': 499,
  'Lawn Mowing': 399,
  Gardening: 449,
  'Lawn Maintenance': 499,
  'Tree Trimming': 599,
  'Swimming Pool Cleaning': 499,
  'Cockroach Treatment': 599,
  'Ant Treatment': 499,
  'Pest Control': 699,
  'Door Lock Repair': 199,
  'Window Repair': 299,
  'Home Repairs': 349,
  'Interior Painting': 699,
  'Exterior Painting': 899,
  'Home Painting': 699,
  'Wall Painting': 499,
  Waterproofing: 799,
  'Tile Installation': 899,
  'Home Renovation': 1999,
  'Furniture Assembly': 249,
  'Furniture Repair': 349,
  'Door Repair': 299,
  'Cabinet Repair': 499,
  'Modular Kitchen Repair': 699,
  'Home Shifting': 1499,
  'Packers & Movers': 1999,
  'Water Purifier Service': 399,
  Locksmith: 299,
  'New Home Construction': 4999,
  'Math Tutoring': 399,
  'English Tutoring': 399,
  'Personal Training': 499,
  'Yoga Session': 399,
};

const deepCleaningPrices: Record<string, number> = {
  'CleanPro Services': 718,
  'HomeShine Experts': 799,
  'QuickClean Hub': 849,
  'Sparkle Home Care': 899,
  'Fresh Home Experts': 399,
};

const providerServiceAllowlist: Record<string, string[]> = {
  'Green Garden Care': ['Lawn Mowing', 'Gardening', 'Lawn Maintenance', 'Tree Trimming'],
  'AquaCare Pool Services': ['Swimming Pool Cleaning'],
};

export const offerings = services.flatMap(service => {
  const category = categories.find(item => item.id === service.categoryId)
  const providers = (category?.providers ?? []).filter((provider) =>
    !providerServiceAllowlist[provider] || providerServiceAllowlist[provider].includes(service.name),
  );
  return providers.map((provider, index) => ({
    id: service.id + '-provider-' + (index + 1),
    service,
    provider,
    rating: getProviderDirectoryEntry(provider)?.rating ?? (index === 0 ? 4.8 : 4.6),
    startingPrice: service.name === 'Deep Cleaning'
      ? deepCleaningPrices[provider] ?? 718
      : Math.max(99, (serviceBasePrices[service.name] ?? 299) + (getProviderDirectoryEntry(provider)?.priceAdjustment ?? 0)),
    locations: index === 0 ? ['Kurnool'] : ['Kurnool', 'Nandyal'],
  }))
})

export type Offering = (typeof offerings)[number]

function normalizeName(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '')
}

export function getLegacyCategoryIds(categoryId: string, categoryName = '') {
  const key = normalizeName(`${categoryId} ${categoryName}`)
  if (key.includes('salon') || key.includes('beauty')) return ['beauty-salon']
  if (key.includes('plumb')) return ['plumbing']
  if (key.includes('clean')) return ['cleaning']
  if (key.includes('electric')) return ['electrical']
  if (key.includes('appliance') || key.includes('aircondition') || key.includes('ac')) return ['appliances']
  if (key.includes('paint') || key.includes('construction')) return ['painting', 'repairs']
  if (key.includes('outdoor') || key.includes('garden') || key.includes('pool')) return ['gardening', 'pest-control']
  if (key.includes('carpentry') || key.includes('furniture')) return ['carpentry']
  if (key.includes('pest')) return ['pest-control']
  if (key.includes('tutor') || key.includes('learning')) return ['tutoring']
  if (key.includes('fitness') || key.includes('yoga')) return ['fitness']
  if (key.includes('repair')) return ['repairs']
  if (key.includes('otherhome') || key.includes('home-services')) return ['home-services', 'repairs', 'appliances']
  const direct = categories.find(category => category.id === categoryId)
  return direct ? [direct.id] : []
}

export function getHomeCategoryIdForLegacy(categoryId: string) {
  const homeIds: Record<string, string> = {
    plumbing: 'plumbing-services',
    electrical: 'electrical-services',
    cleaning: 'home-cleaning',
    'beauty-salon': 'beauty-salon',
    appliances: 'ac-appliances',
    painting: 'painting-construction',
    repairs: 'other-home-services',
    carpentry: 'carpentry-furniture',
    gardening: 'outdoor-garden',
    'pest-control': 'outdoor-garden',
    tutoring: 'other-home-services',
    fitness: 'other-home-services',
    'home-services': 'other-home-services',
  }
  return homeIds[categoryId] ?? categoryId
}

export function findCatalogService(categoryId: string, serviceName: string, categoryName = '') {
  const normalized = normalizeName(serviceName)
  const exact = services.find(service => normalizeName(service.name) === normalized)
  if (exact) return exact

  const allowedCategories = getLegacyCategoryIds(categoryId, categoryName)
  return services.find(service =>
    allowedCategories.includes(service.categoryId)
    && (normalizeName(service.name).includes(normalized) || normalized.includes(normalizeName(service.name))),
  )
}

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
let bookingSequence = 0;

export function createBooking(request: Omit<Booking, 'id'>) {
  if (Date.parse(request.slot.id) <= Date.now()) return null
  const key = request.offering.id + ':' + request.slot.id
  if (bookings.has(key)) return null
  const booking = {
    ...request,
    id: `LC-${Date.now().toString(36).toUpperCase()}-${(++bookingSequence).toString(36).toUpperCase()}`,
  }
  bookings.set(key, booking)
  return booking
}

export function getBooking(id: string) {
  return bookings.get(id) ?? Array.from(bookings.values()).find((booking) => booking.id === id)
}

export function listBookings() {
  return Array.from(bookings.values()).reverse()
}