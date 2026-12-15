// Seed profiles fill the customer directory until provider-profile API data is available.
export type ProviderDirectoryEntry = {
  imageUrl: string;
  rating: number;
  reviews: number;
  experience: string;
  description: string;
  availability: string;
  distance: string;
  hours: string;
  responseTime: string;
  priceAdjustment: number;
};

const servicePhoto = (photoId: string) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=320&h=320&q=80`;

export const providerDirectory: Record<string, ProviderDirectoryEntry> = {
  'CleanPro Services': {
    imageUrl: servicePhoto('photo-1581578731548-c64695cc6952'), rating: 4.9, reviews: 402, experience: '5+ years',
    description: 'Eco-conscious crews using detailed room-by-room cleaning checklists.',
    availability: 'Available Today', distance: '1.2 km away', hours: 'Mon-Sat · 8:00 AM-7:00 PM', responseTime: 'Usually replies in 15 min', priceAdjustment: 0,
  },
  'HomeShine Experts': {
    imageUrl: servicePhoto('photo-1527515637462-cff94eecc1ac'), rating: 4.8, reviews: 276, experience: '4+ years',
    description: 'Apartment and family-home specialists with flexible visit times.',
    availability: 'Available Tomorrow', distance: '1.8 km away', hours: 'Daily · 8:00 AM-8:00 PM', responseTime: 'Usually replies in 20 min', priceAdjustment: -19,
  },
  'QuickClean Hub': {
    imageUrl: servicePhoto('photo-1585421514284-efb74c2b69ba'), rating: 4.7, reviews: 193, experience: '4+ years',
    description: 'Focused kitchen, bathroom and hard-to-reach surface cleaning.',
    availability: 'Available Today', distance: '3.2 km away', hours: 'Mon-Sat · 9:00 AM-7:00 PM', responseTime: 'Usually replies in 30 min', priceAdjustment: 29,
  },
  'Sparkle Home Care': {
    imageUrl: servicePhoto('photo-1556911220-e15b29be8c8f'), rating: 4.6, reviews: 128, experience: '3+ years',
    description: 'Careful home cleaning with extra attention to delicate surfaces.',
    availability: 'Available Tomorrow', distance: '4.5 km away', hours: 'Daily · 8:00 AM-8:00 PM', responseTime: 'Usually replies in 30 min', priceAdjustment: 49,
  },
  'Fresh Home Experts': {
    imageUrl: servicePhoto('photo-1581578731548-c64695cc6952'), rating: 4.9, reviews: 186, experience: '4+ years',
    description: 'Routine, move-in and refresh cleans tailored to your home.',
    availability: 'Available Today', distance: '3.1 km away', hours: 'Daily · 9:00 AM-6:00 PM', responseTime: 'Usually replies in 20 min', priceAdjustment: -35,
  },
  'Glamour At Home': {
    imageUrl: servicePhoto('photo-1560066984-138dadb4c035'), rating: 4.8, reviews: 264, experience: '6+ years',
    description: 'At-home beauty professionals for hair styling and occasion-ready looks.',
    availability: 'Available Today', distance: '1.5 km away', hours: 'Daily · 10:00 AM-7:00 PM', responseTime: 'Usually replies in 15 min', priceAdjustment: 40,
  },
  'Salon at Home Experts': {
    imageUrl: servicePhoto('photo-1522337360788-8b13dee7a37e'), rating: 4.7, reviews: 148, experience: '5+ years',
    description: 'Hair and beauty appointments with service options for everyday care.',
    availability: 'Available Tomorrow', distance: '2.7 km away', hours: 'Tue-Sun · 10:00 AM-8:00 PM', responseTime: 'Usually replies in 25 min', priceAdjustment: -20,
  },
  'Spark Plumbing': {
    imageUrl: servicePhoto('photo-1607472586893-edb57bdc0e39'), rating: 4.7, reviews: 182, experience: '7+ years',
    description: 'Household plumbers specializing in taps, pipe leaks and drain issues.',
    availability: 'Available Today', distance: '1.6 km away', hours: 'Mon-Sat · 8:00 AM-8:00 PM', responseTime: 'Usually replies in 15 min', priceAdjustment: 0,
  },
  'QuickFix Plumbing': {
    imageUrl: servicePhoto('photo-1607472586893-edb57bdc0e39'), rating: 4.6, reviews: 96, experience: '5+ years',
    description: 'Repair visits for common plumbing faults, fittings and water flow problems.',
    availability: 'Available Tomorrow', distance: '2.9 km away', hours: 'Daily · 9:00 AM-7:00 PM', responseTime: 'Usually replies in 25 min', priceAdjustment: 35,
  },
  'Bright Electrical': {
    imageUrl: servicePhoto('photo-1621905251918-48416bd8575a'), rating: 4.8, reviews: 214, experience: '8+ years',
    description: 'Electrical fault finding, wiring checks and fixture installations.',
    availability: 'Available Today', distance: '2.4 km away', hours: 'Mon-Sat · 8:00 AM-7:00 PM', responseTime: 'Usually replies in 20 min', priceAdjustment: 0,
  },
  'Quick Home Repairs': {
    imageUrl: servicePhoto('photo-1581092918056-0c4c3acd3789'), rating: 4.7, reviews: 89, experience: '5+ years',
    description: 'Small household repairs for doors, windows, locks and everyday fittings.',
    availability: 'Available Tomorrow', distance: '3.4 km away', hours: 'Mon-Sat · 9:00 AM-6:00 PM', responseTime: 'Usually replies in 30 min', priceAdjustment: 0,
  },
  'Colour Works': {
    imageUrl: servicePhoto('photo-1600607687939-ce8a6c25118c'), rating: 4.8, reviews: 112, experience: '7+ years',
    description: 'Interior painting and wall-preparation work with careful room protection.',
    availability: 'Available this week', distance: '4.1 km away', hours: 'Mon-Sat · 8:00 AM-6:00 PM', responseTime: 'Usually replies in 1 hr', priceAdjustment: 0,
  },
  'Local Woodworks': {
    imageUrl: servicePhoto('photo-1504148455328-c376907d081c'), rating: 4.7, reviews: 78, experience: '9+ years',
    description: 'Carpentry visits for furniture assembly, adjustments and wood repairs.',
    availability: 'Available Tomorrow', distance: '2.6 km away', hours: 'Mon-Sat · 9:00 AM-7:00 PM', responseTime: 'Usually replies in 30 min', priceAdjustment: 0,
  },
  'Green Garden Care': {
    imageUrl: servicePhoto('photo-1416879595882-3373a0480b5b'), rating: 4.7, reviews: 96, experience: '5+ years',
    description: 'Garden upkeep including lawn care, pruning and seasonal plant maintenance.',
    availability: 'Available Today', distance: '3.7 km away', hours: 'Daily · 7:00 AM-5:00 PM', responseTime: 'Usually replies in 45 min', priceAdjustment: 0,
  },
  'AquaCare Pool Services': {
    imageUrl: servicePhoto('photo-1576013551627-0cc20b96c2a7'), rating: 4.9, reviews: 128, experience: '6+ years',
    description: 'Pool cleaning visits focused on surface care and circulation checks.',
    availability: 'Available Tomorrow', distance: '1.2 km away', hours: 'Mon-Sat · 7:00 AM-6:00 PM', responseTime: 'Usually replies in 20 min', priceAdjustment: 0,
  },
  'CoolCare Services': {
    imageUrl: servicePhoto('photo-1581092918056-0c4c3acd3789'), rating: 4.7, reviews: 163, experience: '6+ years',
    description: 'AC technicians for cooling faults, installation and preventive servicing.',
    availability: 'Available Today', distance: '3.8 km away', hours: 'Daily · 8:00 AM-8:00 PM', responseTime: 'Usually replies in 20 min', priceAdjustment: 0,
  },
  'Safe Pest Care': {
    imageUrl: servicePhoto('photo-1584820927498-cfe5211fd8bf'), rating: 4.8, reviews: 137, experience: '5+ years',
    description: 'Home pest treatments with practical follow-up and prevention guidance.',
    availability: 'Available Tomorrow', distance: '3.3 km away', hours: 'Mon-Sat · 9:00 AM-6:00 PM', responseTime: 'Usually replies in 30 min', priceAdjustment: 0,
  },
  'Local Learning Studio': {
    imageUrl: servicePhoto('photo-1503676260728-1c00da094a0b'), rating: 4.8, reviews: 121, experience: '6+ years',
    description: 'One-to-one tutoring planned around a learner’s level and subject goals.',
    availability: 'By appointment', distance: '2.2 km away', hours: 'Mon-Sat · 3:00 PM-8:00 PM', responseTime: 'Usually replies in 1 hr', priceAdjustment: 0,
  },
  'Active Fitness': {
    imageUrl: servicePhoto('photo-1517836357463-d25dfeac3438'), rating: 4.9, reviews: 103, experience: '5+ years',
    description: 'Personal training and guided movement sessions adapted to your routine.',
    availability: 'Available Today', distance: '2.5 km away', hours: 'Daily · 6:00 AM-9:00 PM', responseTime: 'Usually replies in 30 min', priceAdjustment: 0,
  },
  'Local Home Experts': {
    imageUrl: servicePhoto('photo-1581092918056-0c4c3acd3789'), rating: 4.6, reviews: 148, experience: '5+ years',
    description: 'Home-service coordination for moving, water purifiers and household needs.',
    availability: 'Available this week', distance: '4.8 km away', hours: 'Mon-Sat · 9:00 AM-6:00 PM', responseTime: 'Usually replies in 1 hr', priceAdjustment: 0,
  },
};

export function getProviderDirectoryEntry(providerName: string) {
  return providerDirectory[providerName];
}
