import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import type { UserRole } from './types';

export type AccountRoleOption = {
  value: UserRole;
  title: string;
  description: string;
  icon: ComponentProps<typeof Ionicons>['name'];
};

/** The two account types a user can sign up for (and sign in as). */
export const ACCOUNT_ROLES: AccountRoleOption[] = [
  {
    value: 'CUSTOMER',
    title: 'Customer',
    description: 'Find & book local services',
    icon: 'person-outline',
  },
  {
    value: 'PROVIDER',
    title: 'Provider',
    description: 'Offer services nearby',
    icon: 'briefcase-outline',
  },
];
