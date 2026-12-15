import { create } from 'zustand';
import type { ServiceIcon } from './home-catalog';
import { getServiceImageUrl } from '@/features/customer-services/service-images';

export type BookingStatus = 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled';

export type BookingTimelineEntry = {
  title: string;
  dateTime?: string;
};

export type CustomerBooking = {
  bookingId: string;
  service: string;
  serviceImage: string;
  icon: ServiceIcon;
  tint: string;
  status: BookingStatus;
  schedule: string;
  scheduleDate: string;
  scheduleTime: string;
  provider: string;
  providerImage: string;
  providerPhone: string;
  providerRating: number;
  providerReviews: number;
  packageName: string;
  description: string;
  quantity: number;
  address: string;
  customerName: string;
  customerPhone: string;
  servicePrice: number;
  additionalCharges: number;
  discount: number;
  totalPrice: number;
  paymentMethod: string;
  paymentStatus: string;
  timeline: BookingTimelineEntry[];
  categoryId: string;
  cancellationAllowed: boolean;
  rescheduleAllowed: boolean;
};

export type NewCustomerBooking = Pick<
  CustomerBooking,
  | 'bookingId'
  | 'service'
  | 'icon'
  | 'tint'
  | 'scheduleDate'
  | 'scheduleTime'
  | 'provider'
  | 'providerRating'
  | 'providerReviews'
  | 'packageName'
  | 'description'
  | 'address'
  | 'servicePrice'
  | 'totalPrice'
  | 'categoryId'
> & {
  paymentMethod?: string;
  providerImage?: string;
  providerPhone?: string;
};

export function buildCustomerBooking(input: NewCustomerBooking): CustomerBooking {
  return {
    ...input,
    serviceImage: getServiceImageUrl(input.service, input.categoryId) ?? '',
    status: 'Pending',
    schedule: `${input.scheduleDate} · ${input.scheduleTime}`,
    providerImage: input.providerImage ?? '',
    providerPhone: input.providerPhone ?? '',
    customerName: 'LocalConnect Customer',
    customerPhone: '',
    quantity: 1,
    additionalCharges: input.totalPrice - input.servicePrice,
    discount: 0,
    paymentMethod: input.paymentMethod ?? 'Pay after service',
    paymentStatus: 'Not paid',
    timeline: [{ title: 'Booking Confirmed' }, { title: 'Provider On The Way' }, { title: 'Service Started' }, { title: 'Service Completed' }],
    cancellationAllowed: true,
    rescheduleAllowed: true,
  };
}

const BOOKINGS: CustomerBooking[] = [
  {
    bookingId: 'LC-1028',
    service: 'AC service',
    serviceImage: 'https://images.unsplash.com/photo-1631545806609-8c43c5bfc7a7?auto=format&fit=crop&w=900&q=80',
    icon: 'snow',
    tint: '#2563EB',
    status: 'Confirmed',
    schedule: 'Today, 2:30 PM',
    scheduleDate: 'Dec 8, 2026',
    scheduleTime: '2:30 PM',
    provider: 'Bright Electrical',
    providerImage: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=240&q=80',
    providerPhone: '+91 98888 01028',
    providerRating: 4.8,
    providerReviews: 214,
    packageName: 'AC deep service',
    description: 'Indoor and outdoor unit cleaning, filter wash, and performance check.',
    quantity: 1,
    address: '12, Park Road, near City Centre, Kurnool, Andhra Pradesh 518001',
    customerName: 'LocalConnect Customer',
    customerPhone: '+91 98765 43210',
    servicePrice: 899,
    additionalCharges: 50,
    discount: 0,
    totalPrice: 949,
    paymentMethod: 'Cash after service',
    paymentStatus: 'Pay on completion',
    timeline: [
      { title: 'Booking Confirmed', dateTime: 'Dec 8, 2026 · 11:40 AM' },
      { title: 'Provider On The Way' },
      { title: 'Service Started' },
      { title: 'Service Completed' },
    ],
    categoryId: 'ac-appliances',
    cancellationAllowed: true,
    rescheduleAllowed: true,
  },
  {
    bookingId: 'LC-1021',
    service: 'Plumbing',
    serviceImage: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=900&q=80',
    icon: 'water',
    tint: '#2563EB',
    status: 'Pending',
    schedule: 'Tomorrow, 10:00 AM',
    scheduleDate: 'Dec 9, 2026',
    scheduleTime: '10:00 AM',
    provider: 'Spark Plumbing',
    providerImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80',
    providerPhone: '+91 98888 01021',
    providerRating: 4.7,
    providerReviews: 182,
    packageName: 'Tap and pipe repair',
    description: 'Inspection and repair for leaking taps and household water pipes.',
    quantity: 1,
    address: '12, Park Road, near City Centre, Kurnool, Andhra Pradesh 518001',
    customerName: 'LocalConnect Customer',
    customerPhone: '+91 98765 43210',
    servicePrice: 499,
    additionalCharges: 0,
    discount: 50,
    totalPrice: 449,
    paymentMethod: 'Cash after service',
    paymentStatus: 'Not paid',
    timeline: [
      { title: 'Booking Confirmed' },
      { title: 'Provider On The Way' },
      { title: 'Service Started' },
      { title: 'Service Completed' },
    ],
    categoryId: 'plumbing-services',
    cancellationAllowed: true,
    rescheduleAllowed: false,
  },
  {
    bookingId: 'LC-1018',
    service: 'Fan installation',
    serviceImage: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
    icon: 'construct',
    tint: '#2563EB',
    status: 'Completed',
    schedule: 'Nov 20, 11:00 AM',
    scheduleDate: 'Nov 20, 2026',
    scheduleTime: '11:00 AM',
    provider: 'Ravi Home Experts',
    providerImage: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&q=80',
    providerPhone: '+91 98888 01018',
    providerRating: 4.9,
    providerReviews: 95,
    packageName: 'Ceiling fan installation',
    description: 'Secure ceiling fan installation with electrical connection and safety test.',
    quantity: 1,
    address: '12, Park Road, near City Centre, Kurnool, Andhra Pradesh 518001',
    customerName: 'LocalConnect Customer',
    customerPhone: '+91 98765 43210',
    servicePrice: 699,
    additionalCharges: 0,
    discount: 0,
    totalPrice: 699,
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    timeline: [
      { title: 'Booking Confirmed', dateTime: 'Nov 19, 2026 · 4:12 PM' },
      { title: 'Provider On The Way', dateTime: 'Nov 20, 2026 · 10:32 AM' },
      { title: 'Service Started', dateTime: 'Nov 20, 2026 · 11:04 AM' },
      { title: 'Service Completed', dateTime: 'Nov 20, 2026 · 11:48 AM' },
    ],
    categoryId: 'electrical-services',
    cancellationAllowed: false,
    rescheduleAllowed: false,
  },
];

type CustomerBookingsState = {
  bookings: CustomerBooking[];
  addBooking: (booking: CustomerBooking) => void;
  cancelBooking: (bookingId: string) => void;
  rescheduleBooking: (bookingId: string, date: string, time: string, schedule: string) => void;
};

export const useCustomerBookings = create<CustomerBookingsState>((set) => ({
  bookings: BOOKINGS,
  addBooking: (booking) => set((state) => ({
    bookings: [booking, ...state.bookings.filter((item) => item.bookingId !== booking.bookingId)],
  })),
  cancelBooking: (bookingId) => set((state) => ({
    bookings: state.bookings.map((booking) => booking.bookingId === bookingId
      ? { ...booking, status: 'Cancelled', cancellationAllowed: false, rescheduleAllowed: false }
      : booking),
  })),
  rescheduleBooking: (bookingId, date, time, schedule) => set((state) => ({
    bookings: state.bookings.map((booking) => booking.bookingId === bookingId
      ? { ...booking, schedule, scheduleDate: date, scheduleTime: time }
      : booking),
  })),
}));
