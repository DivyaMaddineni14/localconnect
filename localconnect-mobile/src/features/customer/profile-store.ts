import { create } from 'zustand';
import type { ComponentProps } from 'react';

export type AddressKind = 'Home' | 'Work' | 'Other';

export type ProfileAddress = {
  id: string;
  kind: AddressKind;
  fullAddress: string;
  city: string;
  state: string;
  postalCode: string;
  isDefault: boolean;
};

export type ProfileNotification = {
  id: string;
  kind: 'booking' | 'provider' | 'reminder' | 'completed' | 'offer' | 'payment';
  icon: ComponentProps<typeof import('@expo/vector-icons').Ionicons>['name'];
  title: string;
  description: string;
  createdAt: string;
  unread: boolean;
  bookingId?: string;
};

export type SupportTicket = {
  id: string;
  category: string;
  subject: string;
  description: string;
  bookingId?: string;
  createdAt: string;
  status: 'Open' | 'Resolved';
};

export type NotificationPreference = 'push' | 'email' | 'sms';

const INITIAL_NOTIFICATIONS: ProfileNotification[] = [
  {
    id: 'preview-1',
    kind: 'booking',
    icon: 'calendar',
    title: 'Booking confirmed',
    description: 'Your AC service booking LC-1028 is confirmed.',
    createdAt: '2026-12-08T11:40:00',
    unread: true,
    bookingId: 'LC-1028',
  },
  {
    id: 'preview-2',
    kind: 'provider',
    icon: 'person',
    title: 'Provider update',
    description: 'Bright Electrical is preparing for your appointment.',
    createdAt: '2026-12-08T11:45:00',
    unread: true,
    bookingId: 'LC-1028',
  },
  {
    id: 'preview-3',
    kind: 'booking',
    icon: 'time',
    title: 'Booking pending',
    description: 'Your plumbing request LC-1021 is awaiting provider confirmation.',
    createdAt: '2026-12-07T17:20:00',
    unread: true,
    bookingId: 'LC-1021',
  },
  {
    id: 'preview-4',
    kind: 'reminder',
    icon: 'alarm',
    title: 'Upcoming booking reminder',
    description: 'Your scheduled home service is coming up soon.',
    createdAt: '2026-12-07T09:00:00',
    unread: false,
    bookingId: 'LC-1028',
  },
  {
    id: 'preview-5',
    kind: 'completed',
    icon: 'checkmark-circle',
    title: 'Service completed',
    description: 'Your fan installation LC-1018 has been completed.',
    createdAt: '2026-11-20T11:48:00',
    unread: false,
    bookingId: 'LC-1018',
  },
  {
    id: 'preview-6',
    kind: 'offer',
    icon: 'pricetag',
    title: 'A welcome offer is available',
    description: 'View your LocalConnect welcome offer and offer details.',
    createdAt: '2026-11-19T10:00:00',
    unread: false,
  },
  {
    id: 'preview-7',
    kind: 'payment',
    icon: 'card',
    title: 'Payment update',
    description: 'Payment for booking LC-1018 is marked as paid.',
    createdAt: '2026-11-20T11:50:00',
    unread: false,
    bookingId: 'LC-1018',
  },
];

type ProfileDataState = {
  addresses: ProfileAddress[];
  notifications: ProfileNotification[];
  favoriteProviderIds: string[];
  favoriteServiceIds: string[];
  tickets: SupportTicket[];
  notificationPreferences: Record<NotificationPreference, boolean>;
  language: string;
  saveAddress: (address: Omit<ProfileAddress, 'id'>, id?: string) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
  removeFavoriteProvider: (id: string) => void;
  removeFavoriteService: (id: string) => void;
  addTicket: (ticket: Omit<SupportTicket, 'id' | 'createdAt' | 'status'>) => void;
  setNotificationPreference: (key: NotificationPreference, enabled: boolean) => void;
  setLanguage: (language: string) => void;
};

export const useProfileData = create<ProfileDataState>((set) => ({
  addresses: [],
  notifications: INITIAL_NOTIFICATIONS,
  favoriteProviderIds: ['bright-electrical', 'coolcare'],
  favoriteServiceIds: ['home-cleaning', 'plumbing-services'],
  tickets: [],
  notificationPreferences: { push: true, email: true, sms: false },
  language: 'English',
  saveAddress: (address, id) => set((state) => {
    const addressId = id ?? `address-${Date.now()}`;
    const nextAddress = { ...address, id: addressId };
    const nextAddresses = id
      ? state.addresses.map((item) => item.id === id ? nextAddress : item)
      : [...state.addresses, nextAddress];
    return {
      addresses: address.isDefault
        ? nextAddresses.map((item) => ({ ...item, isDefault: item.id === addressId }))
        : nextAddresses,
    };
  }),
  deleteAddress: (id) => set((state) => {
    const addresses = state.addresses.filter((item) => item.id !== id);
    if (addresses.length > 0 && !addresses.some((item) => item.isDefault)) {
      addresses[0] = { ...addresses[0], isDefault: true };
    }
    return { addresses };
  }),
  setDefaultAddress: (id) => set((state) => ({
    addresses: state.addresses.map((item) => ({ ...item, isDefault: item.id === id })),
  })),
  markNotificationRead: (id) => set((state) => ({
    notifications: state.notifications.map((item) => item.id === id ? { ...item, unread: false } : item),
  })),
  markAllNotificationsRead: () => set((state) => ({
    notifications: state.notifications.map((item) => ({ ...item, unread: false })),
  })),
  deleteNotification: (id) => set((state) => ({
    notifications: state.notifications.filter((item) => item.id !== id),
  })),
  removeFavoriteProvider: (id) => set((state) => ({
    favoriteProviderIds: state.favoriteProviderIds.filter((item) => item !== id),
  })),
  removeFavoriteService: (id) => set((state) => ({
    favoriteServiceIds: state.favoriteServiceIds.filter((item) => item !== id),
  })),
  addTicket: (ticket) => set((state) => ({
    tickets: [{
      ...ticket,
      id: `ticket-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'Open',
    }, ...state.tickets],
  })),
  setNotificationPreference: (key, enabled) => set((state) => ({
    notificationPreferences: { ...state.notificationPreferences, [key]: enabled },
  })),
  setLanguage: (language) => set({ language }),
}));
