import { api } from '@/services/api';
import type { CreateProviderServiceInput, ProviderService, UpdateProviderServiceInput } from './service-store';

export async function fetchProviderServices(): Promise<ProviderService[]> {
  const { data } = await api.get<{ services: ProviderService[] }>('/provider/services');
  return data.services;
}

export async function createProviderService(input: CreateProviderServiceInput): Promise<ProviderService> {
  const { data } = await api.post<{ service: ProviderService }>('/provider/services', input);
  return data.service;
}

export async function updateProviderServiceStatus(
  id: string,
  status: 'published' | 'paused',
): Promise<ProviderService> {
  const { data } = await api.patch<{ service: ProviderService }>(`/provider/services/${id}/status`, { status });
  return data.service;
}

export async function updateProviderService(
  id: string,
  input: UpdateProviderServiceInput,
): Promise<ProviderService> {
  const { data } = await api.patch<{ service: ProviderService }>(`/provider/services/${id}`, input);
  return data.service;
}

export async function deleteProviderService(id: string): Promise<void> {
  await api.delete(`/provider/services/${id}`);
}
