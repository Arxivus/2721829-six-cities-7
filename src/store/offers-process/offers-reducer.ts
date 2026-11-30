import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { City, Offer, Location } from '../../types/types';
import { cities, filterVariants } from '../../const';

interface OffersState {
  city: City | undefined
  offers: Offer[]
  filteredOffers: Offer[]
  activeMarker: Location | undefined
  isLoadingOffers: boolean
}

const initialState: OffersState = {
  city: cities[0],
  offers: [],
  filteredOffers: [],
  activeMarker: undefined,
  isLoadingOffers: false,
}

const offersSlice = createSlice({
  name: 'offers', 
  initialState,
  reducers: {
    changeCity: (state, action: PayloadAction<City | undefined>) => {
      state.city = action.payload

    },
    fillByOffers: (state, action: PayloadAction<Offer[]>) => {
      state.offers = action.payload;
      state.filteredOffers = action.payload

    },
    filterOffers: (state, action: PayloadAction<string>) => {
      switch (action.payload) {
        case filterVariants[0]:
          state.filteredOffers = state.offers;
          break
        case filterVariants[1]:
          state.filteredOffers = [...state.offers].sort((o1, o2) => o1.price - o2.price);
          break
        case filterVariants[2]:
          state.filteredOffers = [...state.offers].sort((o1, o2) => o2.price - o1.price);
          break
        case filterVariants[3]:
          state.filteredOffers = [...state.offers].sort((o1, o2) => o2.rating - o1.rating);
          break
      }

    },
    setActiveMarker: (state, action: PayloadAction<Location | undefined>) => {
      state.activeMarker = action.payload

    },
    setLoadingStatus: (state, action: PayloadAction<boolean>) => {
      state.isLoadingOffers = action.payload

    }
  }
})

export const {
  changeCity,
  fillByOffers,
  filterOffers,
  setActiveMarker,
  setLoadingStatus,
} = offersSlice.actions

export default offersSlice.reducer