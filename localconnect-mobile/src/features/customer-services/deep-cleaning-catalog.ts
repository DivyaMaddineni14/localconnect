export type DeepCleaningProvider = {
  id: string;
  name: string;
  rating: number;
  reviews: number;
  description: string;
  about: string;
  availability: string;
  distance: string;
  startingPrice: number;
  packagePrices: [number, number, number];
  experience: string;
  servicesDone: string;
  area: string;
  hours: string;
  responseTime: string;
  phone: string;
  locations: string[];
  icon: 'sparkles-outline' | 'home-outline' | 'water-outline' | 'leaf-outline';
};

export const deepCleaningProviders: DeepCleaningProvider[] = [
  {
    id: 'cleanpro',
    name: 'CleanPro Services',
    rating: 4.9,
    reviews: 402,
    description: 'Professional deep cleaning for homes with eco-friendly products.',
    about: 'CleanPro Services is a trusted home cleaning provider with 5+ years of experience. We offer professional deep cleaning with trained staff and eco-friendly products.',
    availability: 'Available Today',
    distance: '1.2 km away',
    startingPrice: 718,
    packagePrices: [718, 1097, 1499],
    experience: '5+',
    servicesDone: '1,200+',
    area: 'Kurnool & 10 km radius',
    hours: 'Sun 8:00 AM - 8:00 PM',
    responseTime: 'Within 15 mins',
    phone: '+91 98765 43210',
    locations: ['Kurnool'],
    icon: 'sparkles-outline',
  },
  {
    id: 'homeshine',
    name: 'HomeShine Experts',
    rating: 4.8,
    reviews: 276,
    description: 'Trusted home cleaning and deep cleaning specialists.',
    about: 'HomeShine Experts provide detailed room-by-room home cleaning, with trained staff and flexible scheduling for apartments and family homes.',
    availability: 'Available Tomorrow',
    distance: '1.8 km away',
    startingPrice: 799,
    packagePrices: [799, 1199, 1699],
    experience: '4+',
    servicesDone: '980+',
    area: 'Kurnool & 12 km radius',
    hours: 'Mon - Sun 8:00 AM - 7:00 PM',
    responseTime: 'Within 20 mins',
    phone: '+91 98765 43211',
    locations: ['Kurnool', 'Nandyal'],
    icon: 'home-outline',
  },
  {
    id: 'quickclean',
    name: 'QuickClean Hub',
    rating: 4.7,
    reviews: 193,
    description: 'Deep cleaning, bathroom and kitchen specialists.',
    about: 'QuickClean Hub focuses on kitchen and bathroom deep cleaning, with clear checklists and trained teams for every visit.',
    availability: 'Available Today',
    distance: '3.2 km away',
    startingPrice: 849,
    packagePrices: [849, 1249, 1799],
    experience: '4+',
    servicesDone: '740+',
    area: 'Kurnool & 8 km radius',
    hours: 'Mon - Sat 9:00 AM - 7:00 PM',
    responseTime: 'Within 30 mins',
    phone: '+91 98765 43212',
    locations: ['Kurnool', 'Nandyal'],
    icon: 'water-outline',
  },
  {
    id: 'sparkle-home',
    name: 'Sparkle Home Care',
    rating: 4.6,
    reviews: 128,
    description: 'Complete home deep cleaning with trained professionals.',
    about: 'Sparkle Home Care offers complete deep cleaning with trained professionals and a focus on careful surface and fabric care.',
    availability: 'Available Tomorrow',
    distance: '4.5 km away',
    startingPrice: 899,
    packagePrices: [899, 1299, 1899],
    experience: '3+',
    servicesDone: '520+',
    area: 'Kurnool & 10 km radius',
    hours: 'Mon - Sun 8:00 AM - 8:00 PM',
    responseTime: 'Within 30 mins',
    phone: '+91 98765 43213',
    locations: ['Kurnool', 'Nandyal'],
    icon: 'leaf-outline',
  },
];

export function getDeepCleaningProvider(name?: string) {
  if (!name) return deepCleaningProviders[0];
  return deepCleaningProviders.find((provider) => provider.name === name);
}
