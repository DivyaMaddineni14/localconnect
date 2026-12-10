export type UserRole = 'CUSTOMER' | 'PROVIDER';

/** Row shape returned by the `users` table. */
export interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

/** User shape that is safe to send to clients. */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export function toPublicUser(row: UserRow): PublicUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    createdAt: row.created_at.toISOString(),
  };
}

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface LoginInput {
  email: string;
  password: string;
  role?: UserRole;
}

export interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

export type ProviderServiceStatus = 'draft' | 'published' | 'paused';
export type ServicePricingType = 'starting' | 'fixed';

export interface CreateProviderServiceInput {
  category: string;
  serviceName: string;
  description: string;
  includedItems: string;
  photoDataUrl: string | null;
  price: number;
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
  status: 'draft' | 'published';
}

export type UpdateProviderServiceInput = Omit<CreateProviderServiceInput, 'status'>;

export interface ProviderService extends Omit<CreateProviderServiceInput, 'status'> {
  id: string;
  status: ProviderServiceStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResult {
  user: PublicUser;
  token: string;
}
