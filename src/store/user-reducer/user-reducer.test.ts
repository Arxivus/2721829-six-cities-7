import { describe, it, expect } from 'vitest';
import userReducer, { changeAuthStatus, setUserData } from './user-reducer';
import { AuthorizationStatus } from '../../const';
import { UserInfo } from '../../types/types';

const mockUser = {
  email: 'test@example.com',
  name: 'Test User',
  avatarUrl: 'img/avatar-1.png',
  isPro: false,
  token: 'secret-token',
} as UserInfo;


describe('userSlice reducer', () => {
  it('Must return the initial state for an unknown action', () => {
    const state = userReducer(undefined, { type: 'UNKNOWN' });

    expect(state).toEqual({
      authorizationStatus: AuthorizationStatus.Unknown,
      user: undefined,
    });
  });

  describe('changeAuthStatus', () => {
    it('Must change authorization status', () => {
      const initialState = userReducer(undefined, { type: 'UNKNOWN' });

      const state = userReducer(initialState, changeAuthStatus(AuthorizationStatus.Auth));

      expect(state.authorizationStatus).toBe(AuthorizationStatus.Auth);
      expect(state.user).toBeUndefined();
    });

    it('Must keep user data when changing authorization status', () => {
      const initialState = userReducer(undefined, { type: 'UNKNOWN' });
      const withUser = userReducer(initialState, setUserData(mockUser));

      const state = userReducer(withUser, changeAuthStatus(AuthorizationStatus.NoAuth));

      expect(state.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
      expect(state.user).toEqual(mockUser);
    });
  });

  describe('setUserData', () => {
    it('Must set user data', () => {
      const initialState = userReducer(undefined, { type: 'UNKNOWN' });

      const state = userReducer(initialState, setUserData(mockUser));

      expect(state.user).toEqual(mockUser);
      expect(state.authorizationStatus).toBe(AuthorizationStatus.Unknown);
    });

    it('Must reset user data to undefined', () => {
      const initialState = userReducer(undefined, { type: 'UNKNOWN' });
      const withUser = userReducer(initialState, setUserData(mockUser));

      const state = userReducer(withUser, setUserData(undefined));

      expect(state.user).toBeUndefined();
    });

    it('Must not affect authorization status when resetting user data', () => {
      const initialState = userReducer(undefined, { type: 'UNKNOWN' });
      let state = userReducer(initialState,changeAuthStatus(AuthorizationStatus.Auth));

      state = userReducer(state, setUserData(mockUser));
      state = userReducer(state, setUserData(undefined));

      expect(state.authorizationStatus).toBe(AuthorizationStatus.Auth);
      expect(state.user).toBeUndefined();
    });
  });
});
