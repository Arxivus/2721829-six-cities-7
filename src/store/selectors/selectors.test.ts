import { describe, it, expect } from 'vitest';
import {
  getActiveMarker,
  getFilteredOffers,
  isLoadingOffers,
  getAuthorizationStatus,
  getUser,
  checkIsAuthorized,
  getCity,
  getFavoriteOffers,
  selectOffersForMap,
  selectOffersByCity,
} from './selectors';
import { makeFakeStore, makeMockOffer, mockCity } from '../../utils/mocks';
import { AuthorizationStatus, cities } from '../../const';

describe('selectors', () => {
  describe('simple selectors', () => {
    it('Must return city from offers slice', () => {
      const state = makeFakeStore();

      expect(getCity(state)).toEqual(state.offers.city);
    });

    it('Must return filteredOffers from offers slice', () => {
      const state = makeFakeStore();

      expect(getFilteredOffers(state)).toEqual(state.offers.filteredOffers);
    });

    it('Must return favoriteOffers from offers slice', () => {
      const state = makeFakeStore();

      expect(getFavoriteOffers(state)).toEqual(state.offers.favoriteOffers);
    });

    it('Must return isLoadingOffers from offers slice', () => {
      const state = makeFakeStore();

      expect(isLoadingOffers(state)).toEqual(state.offers.isLoadingOffers);
    });

    it('Must return activeMarker from offers slice', () => {
      const state = makeFakeStore();

      expect(getActiveMarker(state)).toEqual(state.offers.activeMarker);
    });

    it('Must return authorizationStatus from userInfo slice', () => {
      const state = makeFakeStore();

      expect(getAuthorizationStatus(state)).toEqual(state.userInfo.authorizationStatus);
    });

    it('Must return user from userInfo slice', () => {
      const state = makeFakeStore();

      expect(getUser(state)).toEqual(state.userInfo.user);
    });
  });

  describe('checkIsAuthorized', () => {
    it('Must return true when authorization status is Auth', () => {
      const state = makeFakeStore({
        userInfo: {
          authorizationStatus: AuthorizationStatus.Auth,
          user: undefined,
        },
      });

      expect(checkIsAuthorized(state)).toBe(true);
    });

    it('Must return false when authorization status is NoAuth', () => {
      const state = makeFakeStore({
        userInfo: {
          authorizationStatus: AuthorizationStatus.NoAuth,
          user: undefined,
        },
      });

      expect(checkIsAuthorized(state)).toBe(false);
    });

    it('Must return false when authorization status is Unknown', () => {
      const state = makeFakeStore();

      expect(checkIsAuthorized(state)).toBe(false);
    });
  });

  describe('selectOffersByCity', () => {
    it('Must return filteredOffers when city is undefined', () => {
      const offers = [makeMockOffer({ id: '1' }), makeMockOffer({ id: '2' })];
      const state = makeFakeStore({
        offers: {
          ...makeFakeStore().offers,
          city: undefined,
          filteredOffers: offers,
        },
      });

      expect(selectOffersByCity(state)).toEqual(offers);
    });

    it('Must return only offers matching current city', () => {
      const parisOffer = makeMockOffer({ id: 'paris', city: mockCity });
      const amsterdamOffer = makeMockOffer({
        id: 'amsterdam',
        city: { ...mockCity, name: 'Amsterdam' }
      });
      const state = makeFakeStore({
        offers: {
          ...makeFakeStore().offers,
          city: cities[0],
          filteredOffers: [parisOffer, amsterdamOffer],
        },
      });

      const result = selectOffersByCity(state);

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('paris');
    });

    it('Must return empty array when no offers match current city', () => {
      const amsterdamOffer = makeMockOffer({
        id: 'amsterdam',
        city: { ...mockCity, name: 'Amsterdam' }
      });
      const state = makeFakeStore({
        offers: {
          ...makeFakeStore().offers,
          city: cities[0],
          filteredOffers: [amsterdamOffer],
        },
      });

      expect(selectOffersByCity(state)).toEqual([]);
    });

    it('Must memoize result for same input', () => {
      const state = makeFakeStore({
        offers: {
          ...makeFakeStore().offers,
          city: cities[0],
          filteredOffers: [
            makeMockOffer({ id: '1', city: mockCity }),
          ],
        },
      });

      const first = selectOffersByCity(state);
      const second = selectOffersByCity(state);

      expect(first).toBe(second);
    });
  });

  describe('selectOffersForMap', () => {
    it('Must return no more than 3 offers', () => {
      const offers = Array.from({ length: 5 }, (_, i) =>
        makeMockOffer({ id: `${i}`, city: mockCity })
      );
      const state = makeFakeStore({
        offers: {
          ...makeFakeStore().offers,
          city: cities[0],
          filteredOffers: offers,
        },
      });

      expect(selectOffersForMap(state)).toHaveLength(3);
    });

    it('Must return all offers when there are fewer than 3', () => {
      const offers = [makeMockOffer({ id: '1', city: mockCity })];
      const state = makeFakeStore({
        offers: {
          ...makeFakeStore().offers,
          city: cities[0],
          filteredOffers: offers,
        },
      });

      expect(selectOffersForMap(state)).toHaveLength(1);
    });

    it('Must return empty array when there are no offers', () => {
      const state = makeFakeStore({
        offers: {
          ...makeFakeStore().offers,
          city: cities[0],
          filteredOffers: [],
        },
      });

      expect(selectOffersForMap(state)).toEqual([]);
    });

    it('Must return first 3 offers in original order', () => {
      const offers = Array.from({ length: 5 }, (_, i) =>
        makeMockOffer({ id: `${i}`, city: mockCity })
      );
      const state = makeFakeStore({
        offers: {
          ...makeFakeStore().offers,
          city: cities[0],
          filteredOffers: offers,
        },
      });

      expect(selectOffersForMap(state).map((o) => o.id)).toEqual(['0', '1', '2']);
    });
  });
});
