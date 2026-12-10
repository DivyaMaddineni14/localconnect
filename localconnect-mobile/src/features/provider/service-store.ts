import { create } from 'zustand';

export type ProviderServiceStatus = 'published' | 'paused' | 'draft';
export type ServicePricingType = 'starting' | 'fixed';

export interface ProviderServiceDraft {
  category: string;
  serviceName: string;
  description: string;
  includedItems: string;
  photoDataUrl: string | null;
  price: string;
  pricingType: ServicePricingType;
  duration: string;
  extraCharges: string;
  serviceArea: string;
  areaLatitude: number;
  areaLongitude: number;
  radiusKm: number;
  availableDays: string[];
  startTime: string;
  endTime: string;
}

export interface CreateProviderServiceInput extends Omit<ProviderServiceDraft, 'price'> {
  price: number;
  status: 'draft' | 'published';
}

export interface ProviderService extends Omit<ProviderServiceDraft, 'price'> {
  id: string;
  price: number;
  status: ProviderServiceStatus;
  createdAt: string;
  updatedAt: string;
}

interface ProviderServiceStore {
  services: ProviderService[];
  draft: ProviderServiceDraft;
  setServices: (services: ProviderService[]) => void;
  addService: (service: ProviderService) => void;
  updateService: (service: ProviderService) => void;
  updateDraft: (updates: Partial<ProviderServiceDraft>) => void;
  resetDraft: () => void;
}

const initialDraft: ProviderServiceDraft = {
  category: 'Plumbing Services',
  serviceName: 'Tap leak repair',
  description: '',
  includedItems: '',
  photoDataUrl: null,
  price: '299',
  pricingType: 'starting',
  duration: '30–45 min',
  extraCharges: 'Replacement parts quoted separately',
  serviceArea: 'Narasaraopet, Palnadu',
  areaLatitude: 16.2354,
  areaLongitude: 80.0493,
  radiusKm: 5,
  availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  startTime: '9:00 AM',
  endTime: '6:00 PM',
};

function createInitialDraft(): ProviderServiceDraft {
  return { ...initialDraft, availableDays: [...initialDraft.availableDays] };
}

export const useProviderServiceStore = create<ProviderServiceStore>((set) => ({
  services: [],
  draft: createInitialDraft(),
  setServices: (services) => set({ services }),
  addService: (service) => set((state) => ({ services: [service, ...state.services] })),
  updateService: (service) => set((state) => ({
    services: state.services.map((current) => current.id === service.id ? service : current),
  })),
  updateDraft: (updates) => set((state) => ({ draft: { ...state.draft, ...updates } })),
  resetDraft: () => set({ draft: createInitialDraft() }),
}));
