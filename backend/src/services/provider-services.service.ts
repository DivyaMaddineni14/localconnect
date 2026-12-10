import { HttpError } from '../http';
import { ProviderServiceRepository } from '../repositories/provider-service.repository';
import type { CreateProviderServiceInput, ProviderService } from '../types';

export class ProviderServicesService {
  constructor(private readonly services = new ProviderServiceRepository()) {}

  list(providerId: string): Promise<ProviderService[]> {
    return this.services.listByProviderId(providerId);
  }

  create(providerId: string, input: CreateProviderServiceInput): Promise<ProviderService> {
    return this.services.create(providerId, input);
  }

  async updateStatus(
    providerId: string,
    serviceId: string,
    status: 'published' | 'paused',
  ): Promise<ProviderService> {
    const service = await this.services.updateStatus(providerId, serviceId, status);
    if (!service) throw new HttpError(404, 'Service not found or cannot be updated.');
    return service;
  }
}
