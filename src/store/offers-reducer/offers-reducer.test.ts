import offersReducer, {
  changeCity,
  fillByOffers,
  fillByFavorites,
  updateFavoriteOffers,
  filterOffers,
  setActiveMarker,
  setLoadingStatus,
} from './offers-reducer';
import { cities, filterVariants } from '../../const';
import { makeMockOffer, mockLocation } from '../../utils/mocks';
import { describe, it, expect } from 'vitest';

const offers = [
  makeMockOffer({ id: '1', price: 300, rating: 3.5 }),
  makeMockOffer({ id: '2', price: 100, rating: 4.9 }),
  makeMockOffer({ id: '3', price: 200, rating: 4.1 }),
];


describe('offersSlice reducer', () => {
  it('Must return the initial state for an unknown action', () => {
    const state = offersReducer(undefined, { type: 'UNKNOWN' });

    expect(state).toEqual({
      city: cities[0],
      offers: [],
      filteredOffers: [],
      favoriteOffers: [],
      activeMarker: undefined,
      isLoadingOffers: false,
    });
  });

  describe('changeCity', () => {
    it('Must change the city', () => {
      const initialState = offersReducer(undefined, { type: 'UNKNOWN' });
      const newCity = cities[1];

      const state = offersReducer(initialState, changeCity(newCity));

      expect(state.city).toEqual(newCity);
    });

    it('Must set city to undefined', () => {
      const initialState = offersReducer(undefined, { type: 'UNKNOWN' });

      const state = offersReducer(initialState, changeCity(undefined));

      expect(state.city).toBeUndefined();
    });
  });

  describe('fillByOffers', () => {
    it('Must fill offers and filteredOffers with the same array', () => {
      const initialState = offersReducer(undefined, { type: 'UNKNOWN' });

      const state = offersReducer(initialState, fillByOffers(offers));

      expect(state.offers).toEqual(offers);
      expect(state.filteredOffers).toEqual(offers);
    });
  });

  describe('fillByFavorites', () => {
    it('Must fill favoriteOffers', () => {
      const initialState = offersReducer(undefined, { type: 'UNKNOWN' });
      const favorites = [offers[0], offers[2]];

      const state = offersReducer(initialState, fillByFavorites(favorites));

      expect(state.favoriteOffers).toEqual(favorites);
    });
  });

  describe('updateFavoriteOffers', () => {
    it('Must add an offer to favorites if it is not there yet', () => {
      const initialState = offersReducer(undefined, { type: 'UNKNOWN' });
      const withOffers = offersReducer(initialState, fillByOffers(offers));
      const updatedOffer = { ...offers[0], isFavorite: true };

      const state = offersReducer(withOffers, updateFavoriteOffers(updatedOffer));

      expect(state.favoriteOffers).toContainEqual(updatedOffer);
      expect(state.filteredOffers.find((offer) => offer.id === updatedOffer.id)).toEqual(updatedOffer);
    });

    it('Must not duplicate an offer in favorites', () => {
      const initialState = offersReducer(undefined, { type: 'UNKNOWN' });
      let state = offersReducer(initialState, fillByOffers(offers));
      state = offersReducer(state, fillByFavorites([offers[0]]));
      const updatedOffer = { ...offers[0], isFavorite: true };

      state = offersReducer(state, updateFavoriteOffers(updatedOffer));

      expect(state.favoriteOffers.filter((offer) => offer.id === updatedOffer.id)).toHaveLength(1);
    });

    it('Must remove an offer from favorites if isFavorite is false', () => {
      const initialState = offersReducer(undefined, { type: 'UNKNOWN' });
      let state = offersReducer(initialState, fillByOffers(offers));
      state = offersReducer(state, fillByFavorites([offers[0], offers[1]]));
      const updatedOffer = { ...offers[0], isFavorite: false };

      state = offersReducer(state, updateFavoriteOffers(updatedOffer));

      expect(state.favoriteOffers.some((offer) => offer.id === updatedOffer.id)).toBe(false);
      expect(state.filteredOffers.find((offer) => offer.id === updatedOffer.id)).toEqual(updatedOffer);
    });
  });

  describe('filterOffers', () => {
    it('Must return the original list for the first filter variant', () => {
      const initialState = offersReducer(undefined, { type: 'UNKNOWN' });
      let state = offersReducer(initialState, fillByOffers(offers));

      state = offersReducer(state, filterOffers(filterVariants[0]));

      expect(state.filteredOffers).toEqual(offers);
    });

    it('Must sort by price ascending', () => {
      const initialState = offersReducer(undefined, { type: 'UNKNOWN' });
      let state = offersReducer(initialState, fillByOffers(offers));

      state = offersReducer(state, filterOffers(filterVariants[1]));

      expect(state.filteredOffers.map((o) => o.price)).toEqual([100, 200, 300]);
    });

    it('Must sort by price descending', () => {
      const initialState = offersReducer(undefined, { type: 'UNKNOWN' });
      let state = offersReducer(initialState, fillByOffers(offers));

      state = offersReducer(state, filterOffers(filterVariants[2]));

      expect(state.filteredOffers.map((o) => o.price)).toEqual([300, 200, 100]);
    });

    it('Must sort by rating descending', () => {
      const initialState = offersReducer(undefined, { type: 'UNKNOWN' });
      let state = offersReducer(initialState, fillByOffers(offers));

      state = offersReducer(state, filterOffers(filterVariants[3]));

      expect(state.filteredOffers.map((o) => o.rating)).toEqual([4.9, 4.1, 3.5]);
    });
  });

  describe('setActiveMarker', () => {
    it('Must set activeMarker', () => {
      const initialState = offersReducer(undefined, { type: 'UNKNOWN' });

      const state = offersReducer(initialState, setActiveMarker(mockLocation));

      expect(state.activeMarker).toEqual(mockLocation);
    });

    it('Must reset activeMarker to undefined', () => {
      const initialState = offersReducer(undefined, { type: 'UNKNOWN' });
      let state = offersReducer(initialState, setActiveMarker(mockLocation));

      state = offersReducer(state, setActiveMarker(undefined));

      expect(state.activeMarker).toBeUndefined();
    });
  });

  describe('setLoadingStatus', () => {
    it('Must set isLoadingOffers to true', () => {
      const initialState = offersReducer(undefined, { type: 'UNKNOWN' });

      const state = offersReducer(initialState, setLoadingStatus(true));

      expect(state.isLoadingOffers).toBe(true);
    });

    it('Must set isLoadingOffers to false', () => {
      const initialState = offersReducer(undefined, { type: 'UNKNOWN' });
      let state = offersReducer(initialState, setLoadingStatus(true));

      state = offersReducer(state, setLoadingStatus(false));

      expect(state.isLoadingOffers).toBe(false);
    });
  });
});
