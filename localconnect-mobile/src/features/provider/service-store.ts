import { create } from 'zustand';

export type ProviderServiceStatus = 'published' | 'paused' | 'draft';
export type ServicePricingType = 'starting' | 'fixed';

export interface ProviderServiceDraft {
  category: string;
  serviceName: string;
  description: string;
  includedItems: string;
  photoDataUrls: string[];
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

export type UpdateProviderServiceInput = Omit<CreateProviderServiceInput, 'status'>;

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
  editingServiceId: string | null;
  setServices: (services: ProviderService[]) => void;
  addService: (service: ProviderService) => void;
  updateService: (service: ProviderService) => void;
  removeService: (id: string) => void;
  beginEditing: (service: ProviderService) => void;
  updateDraft: (updates: Partial<ProviderServiceDraft>) => void;
  resetDraft: () => void;
}

const initialDraft: ProviderServiceDraft = {
  category: 'Plumbing Services',
  serviceName: 'Tap leak repair',
  description: '',
  includedItems: '',
  photoDataUrls: [],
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
  editingServiceId: null,
  setServices: (services) => set({ services }),
  addService: (service) => set((state) => ({ services: [service, ...state.services] })),
  updateService: (service) => set((state) => ({
    services: state.services.map((current) => current.id === service.id ? service : current),
  })),
  removeService: (id) => set((state) => ({ services: state.services.filter((service) => service.id !== id) })),
  beginEditing: (service) => set({
    editingServiceId: service.id,
    draft: {
      category: service.category,
      serviceName: service.serviceName,
      description: service.description,
      includedItems: service.includedItems,
      photoDataUrls: [...service.photoDataUrls],
      price: String(service.price),
      pricingType: service.pricingType,
      duration: service.duration,
      extraCharges: service.extraCharges,
      serviceArea: service.serviceArea,
      areaLatitude: service.areaLatitude,
      areaLongitude: service.areaLongitude,
      radiusKm: service.radiusKm,
      availableDays: [...service.availableDays],
      startTime: service.startTime,
      endTime: service.endTime,
    },
  }),
  updateDraft: (updates) => set((state) => ({ draft: { ...state.draft, ...updates } })),
  resetDraft: () => set({ draft: createInitialDraft(), editingServiceId: null }),
}));
