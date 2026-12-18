import { describe, it, expect, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import {
  fetchOffersAction,
  fetchFavoritesAction,
  fetchAuthAction,
  logInAction,
  addToFavorites
} from './api-actions';
import { APIRoutes } from '../../api/api';
import { AuthorizationStatus } from '../../const';
import * as offersReducer from '../offers-reducer/offers-reducer';
import * as userReducer from '../user-reducer/user-reducer';
import { makeMockOffer, makeFakeStore } from '../../utils/mocks';
import { AxiosInstance } from 'axios';

const createApi = () => ({
  get: vi.fn(),
  post: vi.fn()
});

const createTestStore = (api: ReturnType<typeof createApi>) =>
  configureStore({
    reducer: (s: ReturnType<typeof makeFakeStore> = makeFakeStore()) => s,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: { extraArgument: api as unknown as AxiosInstance }
      })
  });

describe('api-actions', () => {
  describe('fetchOffersAction', () => {
    it('Must fetch offers and dispatch fillByOffers on success', async () => {
      const api = createApi();
      const offers = [makeMockOffer({ id: '1' }), makeMockOffer({ id: '2' })];
      api.get.mockResolvedValueOnce({ data: offers });

      const store = createTestStore(api);
      const setLoadingSpy = vi.spyOn(offersReducer, 'setLoadingStatus');
      const fillByOffersSpy = vi.spyOn(offersReducer, 'fillByOffers');

      await store.dispatch(fetchOffersAction());

      expect(api.get).toHaveBeenCalledWith(APIRoutes.Offers);
      expect(setLoadingSpy).toHaveBeenCalledWith(true);
      expect(setLoadingSpy).toHaveBeenCalledWith(false);
      expect(fillByOffersSpy).toHaveBeenCalledWith(offers);
    });

    it('Must dispatch fillByOffers with empty array on 401 error', async () => {
      const api = createApi();
      api.get.mockRejectedValueOnce({ response: { status: 401 } });

      const store = createTestStore(api);
      const fillByOffersSpy = vi.spyOn(offersReducer, 'fillByOffers');

      await store.dispatch(fetchOffersAction());

      expect(fillByOffersSpy).toHaveBeenCalledWith([]);
    });

    it('Must set loading false in finally even on error', async () => {
      const api = createApi();
      api.get.mockRejectedValueOnce(new Error('Network error'));

      const store = createTestStore(api);
      const setLoadingSpy = vi.spyOn(offersReducer, 'setLoadingStatus');

      await store.dispatch(fetchOffersAction());

      expect(setLoadingSpy).toHaveBeenLastCalledWith(false);
    });
  });

  describe('fetchFavoritesAction', () => {
    it('Must fetch favorites and dispatch fillByFavorites on success', async () => {
      const api = createApi();
      const favorites = [makeMockOffer({ id: '1' })];
      api.get.mockResolvedValueOnce({ data: favorites });

      const store = createTestStore(api);
      const fillByFavoritesSpy = vi.spyOn(offersReducer, 'fillByFavorites');

      await store.dispatch(fetchFavoritesAction());

      expect(api.get).toHaveBeenCalledWith(APIRoutes.Favorites);
      expect(fillByFavoritesSpy).toHaveBeenCalledWith(favorites);
    });

    it('Must dispatch fillByFavorites with empty array on 401 error', async () => {
      const api = createApi();
      api.get.mockRejectedValueOnce({ response: { status: 401 } });

      const store = createTestStore(api);
      const fillByFavoritesSpy = vi.spyOn(offersReducer, 'fillByFavorites');

      await store.dispatch(fetchFavoritesAction());

      expect(fillByFavoritesSpy).toHaveBeenCalledWith([]);
    });
  });

  describe('fetchAuthAction', () => {
    it('Must set auth status and user data on success', async () => {
      const api = createApi();
      const user = { email: 'test@example.com', token: 'token' };
      api.get.mockResolvedValueOnce({ data: user });

      const store = createTestStore(api);
      const changeAuthSpy = vi.spyOn(userReducer, 'changeAuthStatus');
      const setUserSpy = vi.spyOn(userReducer, 'setUserData');

      await store.dispatch(fetchAuthAction());

      expect(api.get).toHaveBeenCalledWith(APIRoutes.Login);
      expect(changeAuthSpy).toHaveBeenCalledWith(AuthorizationStatus.Auth);
      expect(setUserSpy).toHaveBeenCalledWith(user);
    });

    it('Must set NoAuth status on 401 error', async () => {
      const api = createApi();
      api.get.mockRejectedValueOnce({ response: { status: 401 } });

      const store = createTestStore(api);
      const changeAuthSpy = vi.spyOn(userReducer, 'changeAuthStatus');

      await store.dispatch(fetchAuthAction());

      expect(changeAuthSpy).toHaveBeenCalledWith(AuthorizationStatus.NoAuth);
    });
  });

  describe('logInAction', () => {
    it('Must post credentials, set auth and save token on success', async () => {
      const api = createApi();
      const user = { email: 'test@example.com', token: 'secret-token' };
      api.post.mockResolvedValueOnce({ data: user });
      const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');

      const store = createTestStore(api);
      const changeAuthSpy = vi.spyOn(userReducer, 'changeAuthStatus');
      const setUserSpy = vi.spyOn(userReducer, 'setUserData');

      await store.dispatch(logInAction({ email: 'test@example.com', password: '123456' }));

      expect(api.post).toHaveBeenCalledWith(APIRoutes.Login, {
        email: 'test@example.com',
        password: '123456'
      });
      expect(changeAuthSpy).toHaveBeenCalledWith(AuthorizationStatus.Auth);
      expect(setUserSpy).toHaveBeenCalledWith(user);
      expect(setItemSpy).toHaveBeenCalledWith('six-cities-token', 'secret-token');

      setItemSpy.mockRestore();
    });

    it('Must set NoAuth status on 400 error', async () => {
      const api = createApi();
      api.post.mockRejectedValueOnce({ response: { status: 400, data: 'bad request' } });

      const store = createTestStore(api);
      const changeAuthSpy = vi.spyOn(userReducer, 'changeAuthStatus');

      await store.dispatch(logInAction({ email: 'test@example.com', password: 'wrong' }));

      expect(changeAuthSpy).toHaveBeenCalledWith(AuthorizationStatus.NoAuth);
    });
  });

  describe('addToFavorites', () => {
    it('Must post favorite request and dispatch updateFavoriteOffers', async () => {
      const api = createApi();
      const updatedOffer = makeMockOffer({ id: '1', isFavorite: true });
      api.post.mockResolvedValueOnce({ data: updatedOffer });

      const store = createTestStore(api);
      const updateSpy = vi.spyOn(offersReducer, 'updateFavoriteOffers');

      await store.dispatch(addToFavorites({ id: '1', status: 1 }));

      expect(api.post).toHaveBeenCalledWith(APIRoutes.Favorite('1', 1));
      expect(updateSpy).toHaveBeenCalledWith(updatedOffer);
    });

    it('Must not dispatch updateFavoriteOffers on error', async () => {
      const api = createApi();
      api.post.mockRejectedValueOnce({ response: { status: 400 } });

      const store = createTestStore(api);
      const updateSpy = vi.spyOn(offersReducer, 'updateFavoriteOffers');

      await store.dispatch(addToFavorites({ id: '1', status: 1 }));

      expect(updateSpy).not.toHaveBeenCalled();
    });
  });
});
