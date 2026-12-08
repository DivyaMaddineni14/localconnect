import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { api, getApiErrorMessage } from '@/services/api';

export type ServiceIcon = ComponentProps<typeof Ionicons>['name'];

export type ServiceCategory = {
  id: string;
  name: string;
  description: string;
  icon: ServiceIcon;
  tint: string;
  startingPrice: number;
  rating: number;
  reviews: number;
  services: string[];
  searchTerms: string[];
  imageUrl?: string;
};

export type FeaturedProvider = {
  id: string;
  name: string;
  category: string;
  categoryId: string;
  rating: number;
  reviews: number;
  distance: string;
  startingPrice: number;
  tint: string;
  icon: ServiceIcon;
};

const DEMO_CATEGORIES: ServiceCategory[] = [
  { id: 'home-cleaning', name: 'Home Cleaning', description: 'A fresh, spotless home', icon: 'sparkles-outline', tint: '#5CA878', startingPrice: 399, rating: 4.9, reviews: 402, services: ['Home Cleaning', 'Deep Cleaning', 'Bathroom Cleaning', 'Kitchen Cleaning', 'Sofa Cleaning'], searchTerms: ['house cleaning'] },
  { id: 'electrical-services', name: 'Electrical Services', description: 'Safe wiring, installation & repairs', icon: 'flash-outline', tint: '#E7A520', startingPrice: 299, rating: 4.8, reviews: 320, services: ['Electrical Wiring', 'Fan Repair', 'Light Installation', 'Switch Repair', 'Inverter Installation'], searchTerms: ['electrician', 'wiring installation'] },
  { id: 'plumbing-services', name: 'Plumbing Services', description: 'Leaks, taps, drains & fittings', icon: 'water-outline', tint: '#438BC0', startingPrice: 199, rating: 4.7, reviews: 286, services: ['Pipe Repair', 'Tap Repair', 'Bathroom Plumbing', 'Drain Cleaning', 'Water Tank Cleaning'], searchTerms: ['plumbing', 'leak repair'] },
  { id: 'ac-appliances', name: 'AC & Appliances', description: 'Appliance service & installation', icon: 'snow-outline', tint: '#3D8DCC', startingPrice: 499, rating: 4.8, reviews: 210, services: ['AC Repair', 'AC Installation', 'Refrigerator Repair', 'Washing Machine Repair', 'TV Repair'], searchTerms: ['air conditioner service', 'air conditioning'] },
  { id: 'painting-construction', name: 'Painting & Construction', description: 'Upgrade, renovate & build', icon: 'color-palette-outline', tint: '#EF7C55', startingPrice: 699, rating: 4.7, reviews: 186, services: ['Home Painting', 'Wall Painting', 'Waterproofing', 'Tile Installation', 'Home Renovation'], searchTerms: ['interior painting', 'exterior painting', 'home building'] },
  { id: 'outdoor-garden', name: 'Outdoor & Garden', description: 'Care for your garden and outdoor spaces', icon: 'leaf-outline', tint: '#12A6A6', startingPrice: 449, rating: 4.8, reviews: 250, services: ['Gardening', 'Lawn Maintenance', 'Tree Trimming', 'Pest Control', 'Swimming Pool Cleaning'], searchTerms: ['pool maintenance', 'lawn care', 'pest treatment'] },
  { id: 'carpentry-furniture', name: 'Carpentry & Furniture', description: 'Repairs and custom furniture care', icon: 'hammer-outline', tint: '#A7784D', startingPrice: 349, rating: 4.7, reviews: 174, services: ['Furniture Repair', 'Door Repair', 'Furniture Assembly', 'Modular Kitchen Repair'], searchTerms: ['woodwork', 'carpenter'] },
  { id: 'other-home-services', name: 'Other Home Services', description: 'More help for your home', icon: 'home-outline', tint: '#8B6FC0', startingPrice: 299, rating: 4.6, reviews: 148, services: ['Home Shifting', 'Packers & Movers', 'Water Purifier Service', 'Locksmith', 'New Home Construction'], searchTerms: ['moving', 'water filter repair', 'lock repair', 'house construction'] },
];

export const featuredProviders: FeaturedProvider[] = [
  { id: 'aqua-care', name: 'AquaCare Pool Services', category: 'Pool cleaning', categoryId: 'outdoor-garden', rating: 4.9, reviews: 128, distance: '1.2 km', startingPrice: 499, tint: '#DDF5F3', icon: 'water-outline' },
  { id: 'bright-electrical', name: 'Bright Electrical', category: 'Electrical', categoryId: 'electrical-services', rating: 4.8, reviews: 214, distance: '2.4 km', startingPrice: 299, tint: '#FFF2D8', icon: 'flash-outline' },
  { id: 'fresh-home', name: 'Fresh Home Experts', category: 'Home cleaning', categoryId: 'home-cleaning', rating: 4.9, reviews: 186, distance: '3.1 km', startingPrice: 399, tint: '#E7F5E9', icon: 'sparkles-outline' },
  { id: 'coolcare', name: 'CoolCare Services', category: 'AC repair', categoryId: 'ac-appliances', rating: 4.7, reviews: 163, distance: '3.8 km', startingPrice: 499, tint: '#E3F2FD', icon: 'snow-outline' },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function visualFor(name: string): Pick<ServiceCategory, 'icon' | 'tint'> {
  const normalized = name.toLowerCase();
  if (normalized.includes('pool') || normalized.includes('plumb') || normalized.includes('water')) {
    return { icon: 'water-outline', tint: '#438BC0' };
  }
  if (normalized.includes('paint')) return { icon: 'color-palette-outline', tint: '#EF7C55' };
  if (normalized.includes('construction') || normalized.includes('build')) return { icon: 'business-outline', tint: '#64748B' };
  if (normalized.includes('electric') || normalized.includes('wiring')) return { icon: 'flash-outline', tint: '#E7A520' };
  if (normalized.includes('tile')) return { icon: 'grid-outline', tint: '#8B6FC0' };
  if (normalized.includes('ac') || normalized.includes('air condition')) return { icon: 'snow-outline', tint: '#3D8DCC' };
  if (normalized.includes('clean')) return { icon: 'sparkles-outline', tint: '#5CA878' };
  if (normalized.includes('pest')) return { icon: 'bug-outline', tint: '#AE8B3E' };
  return { icon: 'construct-outline', tint: '#EF7C55' };
}

function optionalNumber(value: unknown, fallback: number): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function normalizeCategories(payload: unknown): ServiceCategory[] {
  const entries = Array.isArray(payload)
    ? payload
    : isRecord(payload) && Array.isArray(payload.categories)
      ? payload.categories
      : [];

  return entries.flatMap((entry, index) => {
    if (!isRecord(entry) || typeof entry.id !== 'string' || typeof entry.name !== 'string') return [];
    const name = entry.name.trim();
    const id = entry.id.trim();
    if (!name || !id) return [];
    const fallback = DEMO_CATEGORIES[index % DEMO_CATEGORIES.length];
    const visual = visualFor(name);
    const imageUrl = typeof entry.imageUrl === 'string' ? entry.imageUrl : undefined;
    const services = Array.isArray(entry.services)
      ? entry.services.flatMap((service) => {
        if (typeof service === 'string') return [service];
        return isRecord(service) && typeof service.name === 'string' ? [service.name] : [];
      })
      : [name];
    const searchTerms = Array.isArray(entry.searchTerms)
      ? entry.searchTerms.filter((term): term is string => typeof term === 'string')
      : services;
    return [{
      id,
      name,
      description: typeof entry.description === 'string' ? entry.description : fallback.description,
      icon: visual.icon,
      tint: visual.tint,
      startingPrice: optionalNumber(entry.startingPrice, fallback.startingPrice),
      rating: optionalNumber(entry.rating, fallback.rating),
      reviews: optionalNumber(entry.reviews, fallback.reviews),
      services,
      searchTerms,
      ...(imageUrl ? { imageUrl } : {}),
    }];
  });
}

export async function fetchServiceCategories(): Promise<ServiceCategory[]> {
  const { data } = await api.get<unknown>('/services/categories', { timeout: 3500 });
  const categories = normalizeCategories(data);
  if (categories.length === 0) throw new Error('The service catalog returned no valid categories.');
  return categories;
}

export function getDemoCategories(): ServiceCategory[] {
  return DEMO_CATEGORIES;
}

export function getCatalogErrorMessage(error: unknown): string {
  return getApiErrorMessage(error, 'The service catalog is unavailable.');
}
