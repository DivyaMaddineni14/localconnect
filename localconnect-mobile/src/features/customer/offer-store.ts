import { create } from 'zustand';

type OfferState = {
  welcomeOfferClaimed: boolean;
  claimWelcomeOffer: () => void;
};

export const useOfferStore = create<OfferState>((set) => ({
  welcomeOfferClaimed: false,
  claimWelcomeOffer: () => set({ welcomeOfferClaimed: true }),
}));
