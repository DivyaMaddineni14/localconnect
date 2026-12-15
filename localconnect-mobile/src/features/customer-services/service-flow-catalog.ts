import { featuredProviders, getDemoCategories, type ServiceIcon } from '@/features/customer/home-catalog';
import {
  categories,
  findCatalogService,
  getHomeCategoryIdForLegacy,
  getLegacyCategoryIds,
  offerings,
  services,
  type Offering,
} from './catalog';
import { getCleaningPackages } from './DeepCleaningFlow';
import { getDeepCleaningProvider } from './deep-cleaning-catalog';
import { getProviderDirectoryEntry } from './provider-directory';

export type ServiceFlowParams = Record<string, string | string[] | undefined>;

export type ServiceFlowSelection = {
  serviceId: string;
  serviceName: string;
  serviceDescription: string;
  categoryId: string;
  categoryName: string;
  homeCategoryId: string;
  icon: ServiceIcon;
  tint: string;
  startingPrice: number;
  rating: number;
  location: string;
};

export type ServiceFlowProvider = {
  name: string;
  serviceId: string;
  serviceName: string;
  serviceDescription: string;
  rating: number;
  reviews: number;
  startingPrice: number;
  description: string;
  experience: string;
  imageUrl: string;
  availability: string;
  distance: string;
  icon: ServiceIcon;
  tint: string;
};

export type ServiceFlowProviderDetails = ServiceFlowProvider & {
  about: string;
  area: string;
  hours: string;
  responseTime: string;
  servicesOffered: string[];
  phone?: string;
};

export type ServiceFlowPackage = {
  id: 'standard' | 'deep' | 'maintenance';
  name: string;
  description: string;
  price: number;
  duration: string;
};

function value(params: ServiceFlowParams, key: string) {
  const entry = params[key];
  return typeof entry === 'string' ? entry : '';
}

function positiveNumber(input: string, fallback: number) {
  const number = Number(input);
  return Number.isFinite(number) && number > 0 ? number : fallback;
}

function matchingOfferings(selection: ServiceFlowSelection, providerName = '') {
  return offerings.filter((offering) =>
    (!selection.serviceId || offering.service.id === selection.serviceId)
    && (!selection.categoryId || offering.service.categoryId === selection.categoryId)
    && (!providerName || offering.provider === providerName)
    && offering.locations.some((city) => city.toLowerCase() === selection.location.toLowerCase()),
  );
}

export function resolveServiceFlow(params: ServiceFlowParams): ServiceFlowSelection {
  const requestedCategoryId = value(params, 'categoryId');
  const requestedCategoryName = value(params, 'categoryName') || value(params, 'name');
  const requestedServiceName = value(params, 'serviceName');
  const requestedServiceId = value(params, 'serviceId');
  const location = value(params, 'location') || 'Kurnool';
  const requestedProvider = value(params, 'providerName');
  const matchedService = (requestedServiceId ? services.find((service) => service.id === requestedServiceId) : undefined)
    ?? (requestedServiceName ? findCatalogService(requestedCategoryId, requestedServiceName, requestedCategoryName) : undefined);
  const categoryIds = getLegacyCategoryIds(requestedCategoryId, requestedCategoryName);
  const providerOffering = !matchedService && requestedProvider
    ? offerings.find((offering) =>
      offering.provider === requestedProvider
      && (!categoryIds.length || categoryIds.includes(offering.service.categoryId))
      && offering.locations.some((city) => city.toLowerCase() === location.toLowerCase()),
    )
    : undefined;
  const service = matchedService ?? providerOffering?.service;
  const categoryId = service?.categoryId ?? categoryIds[0] ?? requestedCategoryId;
  const localCategory = categories.find((category) => category.id === categoryId);
  const homeCategoryId = getHomeCategoryIdForLegacy(categoryId);
  const homeCategory = getDemoCategories().find((category) => category.id === homeCategoryId);
  const categoryName = localCategory?.name || homeCategory?.name || requestedCategoryName || 'Home Services';
  const serviceName = requestedServiceName || service?.name || '';
  const serviceDescription = value(params, 'serviceDescription')
    || value(params, 'description')
    || service?.description
    || `${serviceName || categoryName} services from trusted local professionals.`;
  const categoryOffers = offerings.filter((offering) =>
    (!categoryId || offering.service.categoryId === categoryId)
    && offering.locations.some((city) => city.toLowerCase() === location.toLowerCase()),
  );
  const serviceOffers = service
    ? categoryOffers.filter((offering) => offering.service.id === service.id)
    : categoryOffers;
  const defaultPrice = serviceOffers.length
    ? Math.min(...serviceOffers.map((offering) => offering.startingPrice))
    : homeCategory?.startingPrice ?? 299;
  const providerOffer = serviceOffers.find((offering) => offering.provider === requestedProvider);

  return {
    serviceId: service?.id ?? '',
    serviceName: serviceName || categoryName,
    serviceDescription,
    categoryId,
    categoryName,
    homeCategoryId,
    icon: homeCategory?.icon ?? 'construct-outline',
    tint: homeCategory?.tint ?? '#2563EB',
    startingPrice: positiveNumber(value(params, 'startingPrice'), providerOffer?.startingPrice ?? defaultPrice),
    rating: positiveNumber(value(params, 'rating'), providerOffer?.rating ?? 4.7),
    location,
  };
}

export function getServiceFlowProviders(
  selection: ServiceFlowSelection,
  providerName = '',
): ServiceFlowProvider[] {
  const distinct = new Map<string, Offering>();
  for (const offering of matchingOfferings(selection, providerName)) {
    if (!distinct.has(offering.provider)) distinct.set(offering.provider, offering);
  }
  return [...distinct.values()].map((offering) => {
    const deepProvider = selection.serviceName.toLowerCase() === 'deep cleaning'
      ? getDeepCleaningProvider(offering.provider)
      : undefined;
    const directoryEntry = getProviderDirectoryEntry(offering.provider);
    const featuredProvider = featuredProviders.find((provider) => provider.name === offering.provider);
    return {
      name: offering.provider,
      serviceId: offering.service.id,
      serviceName: offering.service.name,
      serviceDescription: offering.service.description,
      rating: deepProvider?.rating ?? directoryEntry?.rating ?? offering.rating,
      reviews: deepProvider?.reviews ?? directoryEntry?.reviews ?? featuredProvider?.reviews ?? 0,
      startingPrice: deepProvider?.startingPrice ?? offering.startingPrice,
      description: deepProvider?.description ?? directoryEntry?.description ?? offering.service.description,
      experience: deepProvider ? `${deepProvider.experience} years` : directoryEntry?.experience ?? 'Not listed',
      imageUrl: directoryEntry?.imageUrl ?? '',
      availability: deepProvider?.availability ?? directoryEntry?.availability ?? 'By appointment',
      distance: deepProvider?.distance ?? directoryEntry?.distance ?? `Serving ${selection.location}`,
      icon: selection.icon,
      tint: selection.tint,
    };
  });
}

export function getServiceFlowProviderDetails(
  selection: ServiceFlowSelection,
  providerName: string,
): ServiceFlowProviderDetails | undefined {
  const provider = getServiceFlowProviders(selection, providerName)[0];
  if (!provider) return undefined;
  const deepProvider = selection.serviceName.toLowerCase() === 'deep cleaning'
    ? getDeepCleaningProvider(providerName)
    : undefined;
  const directoryEntry = getProviderDirectoryEntry(providerName);
  const featuredProvider = featuredProviders.find((item) => item.name === providerName);
  const offeredServices = [...new Set(offerings
    .filter((offering) =>
      offering.provider === providerName
      && (!selection.categoryId || offering.service.categoryId === selection.categoryId)
      && offering.locations.some((city) => city.toLowerCase() === selection.location.toLowerCase()),
    )
    .map((offering) => offering.service.name))];
  const serviceLocations = [...new Set(offerings
    .filter((offering) =>
      offering.provider === providerName
      && (!selection.categoryId || offering.service.categoryId === selection.categoryId),
    )
    .flatMap((offering) => offering.locations))];
  return {
    ...provider,
    about: deepProvider?.about
      ?? `${providerName} brings ${provider.experience} of experience. ${provider.description} ${selection.serviceDescription}`,
    area: deepProvider?.area ?? (serviceLocations.join(' & ') || selection.location),
    hours: deepProvider?.hours ?? directoryEntry?.hours ?? 'Appointments by request',
    responseTime: deepProvider?.responseTime ?? directoryEntry?.responseTime ?? 'Provider confirms after booking',
    servicesOffered: offeredServices.length ? offeredServices : [selection.serviceName],
    ...(deepProvider?.phone ? { phone: deepProvider.phone } : {}),
    reviews: deepProvider?.reviews ?? directoryEntry?.reviews ?? featuredProvider?.reviews ?? provider.reviews,
  };
}

export function getServiceFlowPackages(
  selection: ServiceFlowSelection,
  providerName: string,
  startingPrice?: number,
): ServiceFlowPackage[] {
  if (selection.serviceName.toLowerCase() === 'deep cleaning' && getDeepCleaningProvider(providerName)) {
    return getCleaningPackages(providerName);
  }

  const providerOffer = matchingOfferings(selection, providerName)[0];
  const basePrice = positiveNumber(String(startingPrice ?? 0), providerOffer?.startingPrice ?? selection.startingPrice);
  const namesByCategory: Record<string, [string, string, string]> = {
    'beauty-salon': ['Essential Package', 'Signature Package', 'Complete Package'],
    plumbing: ['Basic Repair', 'Standard Plumbing', 'Complete Plumbing'],
    electrical: ['Basic Electrical Work', 'Standard Service', 'Complete Installation'],
    appliances: ['Inspection & Repair', 'Standard Service', 'Complete Service'],
    gardening: ['Essential Service', 'Standard Care', 'Complete Care'],
    'pest-control': ['Essential Treatment', 'Standard Treatment', 'Complete Treatment'],
  };
  const names: [string, string, string] = namesByCategory[selection.categoryId]
    ?? ['Standard Service', 'Enhanced Service', 'Complete Service'];
  return [
    { id: 'standard', name: names[0], description: selection.serviceDescription, price: basePrice, duration: '1 - 2 hrs' },
    { id: 'deep', name: names[1], description: `Extended ${selection.serviceName.toLowerCase()} service with additional care.`, price: Math.round(basePrice * 1.5), duration: '2 - 3 hrs' },
    { id: 'maintenance', name: names[2], description: `Complete ${selection.serviceName.toLowerCase()} service for broader needs.`, price: Math.round(basePrice * 2.1), duration: '3 - 4 hrs' },
  ];
}
