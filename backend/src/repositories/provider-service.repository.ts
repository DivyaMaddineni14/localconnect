import { pool } from '../db';
import type {
  CreateProviderServiceInput,
  ProviderService,
  ProviderServiceStatus,
  UpdateProviderServiceInput,
} from '../types';

interface ProviderServiceRow {
  id: string;
  category: string;
  service_name: string;
  description: string;
  included_items: string;
  photo_data_urls: string[];
  price_amount: string;
  pricing_type: 'starting' | 'fixed';
  duration: string;
  extra_charges: string;
  service_area: string;
  area_latitude: number;
  area_longitude: number;
  radius_km: number;
  available_days: string[];
  start_time: string;
  end_time: string;
  status: ProviderServiceStatus;
  created_at: Date;
  updated_at: Date;
}

const SERVICE_COLUMNS = `
  id, category, service_name, description, included_items, photo_data_urls,
  price_amount, pricing_type, duration, extra_charges, service_area,
  area_latitude, area_longitude, radius_km, available_days,
  start_time, end_time, status, created_at, updated_at
`;

function toProviderService(row: ProviderServiceRow): ProviderService {
  return {
    id: row.id,
    category: row.category,
    serviceName: row.service_name,
    description: row.description,
    includedItems: row.included_items,
    photoDataUrls: row.photo_data_urls,
    price: Number(row.price_amount),
    pricingType: row.pricing_type,
    duration: row.duration,
    extraCharges: row.extra_charges,
    serviceArea: row.service_area,
    areaLatitude: row.area_latitude,
    areaLongitude: row.area_longitude,
    radiusKm: row.radius_km,
    availableDays: row.available_days,
    startTime: row.start_time,
    endTime: row.end_time,
    status: row.status,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

export class ProviderServiceRepository {
  async listByProviderId(providerId: string): Promise<ProviderService[]> {
    const { rows } = await pool.query<ProviderServiceRow>(
      `SELECT ${SERVICE_COLUMNS}
       FROM provider_services
       WHERE provider_id = $1
       ORDER BY created_at DESC`,
      [providerId],
    );
    return rows.map(toProviderService);
  }

  async create(providerId: string, input: CreateProviderServiceInput): Promise<ProviderService> {
    const { rows } = await pool.query<ProviderServiceRow>(
      `INSERT INTO provider_services (
         provider_id, category, service_name, description, included_items, photo_data_urls,
         price_amount, pricing_type, duration, extra_charges, service_area,
         area_latitude, area_longitude, radius_km, available_days,
         start_time, end_time, status
       )
       VALUES (
         $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18
       )
       RETURNING ${SERVICE_COLUMNS}`,
      [
        providerId,
        input.category,
        input.serviceName,
        input.description,
        input.includedItems,
        input.photoDataUrls,
        input.price,
        input.pricingType,
        input.duration,
        input.extraCharges,
        input.serviceArea,
        input.areaLatitude,
        input.areaLongitude,
        input.radiusKm,
        input.availableDays,
        input.startTime,
        input.endTime,
        input.status,
      ],
    );
    return toProviderService(rows[0]);
  }

  async updateStatus(
    providerId: string,
    serviceId: string,
    status: 'published' | 'paused',
  ): Promise<ProviderService | null> {
    const { rows } = await pool.query<ProviderServiceRow>(
      `UPDATE provider_services
       SET status = $3, updated_at = now()
       WHERE id = $1 AND provider_id = $2 AND status != 'draft'
       RETURNING ${SERVICE_COLUMNS}`,
      [serviceId, providerId, status],
    );
    return rows[0] ? toProviderService(rows[0]) : null;
  }

  async update(
    providerId: string,
    serviceId: string,
    input: UpdateProviderServiceInput,
  ): Promise<ProviderService | null> {
    const { rows } = await pool.query<ProviderServiceRow>(
      `UPDATE provider_services
       SET category = $3, service_name = $4, description = $5, included_items = $6,
           photo_data_urls = $7, price_amount = $8, pricing_type = $9, duration = $10,
           extra_charges = $11, service_area = $12, area_latitude = $13,
           area_longitude = $14, radius_km = $15, available_days = $16,
           start_time = $17, end_time = $18, updated_at = now()
       WHERE id = $1 AND provider_id = $2
       RETURNING ${SERVICE_COLUMNS}`,
      [
        serviceId,
        providerId,
        input.category,
        input.serviceName,
        input.description,
        input.includedItems,
        input.photoDataUrls,
        input.price,
        input.pricingType,
        input.duration,
        input.extraCharges,
        input.serviceArea,
        input.areaLatitude,
        input.areaLongitude,
        input.radiusKm,
        input.availableDays,
        input.startTime,
        input.endTime,
      ],
    );
    return rows[0] ? toProviderService(rows[0]) : null;
  }

  async delete(providerId: string, serviceId: string): Promise<boolean> {
    const { rowCount } = await pool.query(
      'DELETE FROM provider_services WHERE id = $1 AND provider_id = $2',
      [serviceId, providerId],
    );
    return (rowCount ?? 0) > 0;
  }
}
