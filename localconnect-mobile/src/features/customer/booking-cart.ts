import { create } from 'zustand';

export type CartItem = {
  id: string;
  categoryId: string;
  categoryName: string;
  packageName: string;
  price: number;
  date: string;
  time: string;
};

type BookingCartState = {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
};

export const useBookingCart = create<BookingCartState>((set) => ({
  items: [],
  addItem: (item) => set((state) => ({ items: [...state.items, item] })),
  removeItem: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
}));