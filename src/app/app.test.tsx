import { render, screen, cleanup } from '@testing-library/react';
import { MemoryHistory, createMemoryHistory } from 'history';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { App, AppPaths } from './app';
import { withHistory, withStore } from '../utils/mock-component';
import { makeFakeStore } from '../utils/mocks';
import { AuthorizationStatus } from '../const';

vi.mock('../store/api-actions', () => ({
  fetchOffersAction: vi.fn(() => ({ type: 'offers/fetch' })),
  fetchAuthAction: vi.fn(() => ({ type: 'auth/fetch' })),
  fetchFavoritesAction: vi.fn(() => ({ type: 'favorites/fetch' })),
  fetchOfferAction: vi.fn(() => ({ type: 'offer/fetch' })),
  fetchNearbyOffersAction: vi.fn(() => ({ type: 'nearby/fetch' })),
  fetchReviewsAction: vi.fn(() => ({ type: 'reviews/fetch' }))

}));

vi.mock('../pages/offer/offer', () => ({
  default: () => <h1>Offer Page</h1>,
}));

describe('Application Routing', () => {
  let mockHistory: MemoryHistory;

  beforeEach(() => {
    mockHistory = createMemoryHistory();
  });

  afterEach(() => {
    cleanup();
  });

  it('Must render "MainPage" when user navigate to "/"', () => {
    mockHistory.push(AppPaths.Main);

    const withHistoryComponent = withHistory(<App />, mockHistory);
    const { withStoreComponent } = withStore(
      withHistoryComponent,
      makeFakeStore()
    );

    render(withStoreComponent);

    expect(screen.getByText(/No places to stay available/i)).toBeInTheDocument();
  });

  it('Must render "Login" when user navigate to "/login"', () => {
    mockHistory.push(AppPaths.Login);

    const withHistoryComponent = withHistory(<App />, mockHistory);
    const { withStoreComponent } = withStore(
      withHistoryComponent,
      makeFakeStore()
    );

    render(withStoreComponent);

    expect(screen.getByText(/E-mail/i)).toBeInTheDocument();
    expect(screen.getByText(/Password/i)).toBeInTheDocument();
  });

  it('Must render "Favorites" when user navigate to "/favorites" and is authorized', () => {
    mockHistory.push(AppPaths.Favorites);

    const withHistoryComponent = withHistory(<App />, mockHistory);
    const { withStoreComponent } = withStore(
      withHistoryComponent,
      makeFakeStore({
        userInfo: {
          authorizationStatus: AuthorizationStatus.Auth,
          user: undefined,
        },
      })
    );

    render(withStoreComponent);


    expect(screen.getByText(/Nothing yet saved\./i)).toBeInTheDocument();
  });

  it('Must render "Offer" when user navigate to "/offer/:offerId"', () => {
    mockHistory.push('/offer/1');

    const withHistoryComponent = withHistory(<App />, mockHistory);
    const { withStoreComponent } = withStore(
      withHistoryComponent,
      makeFakeStore()
    );

    render(withStoreComponent);
    expect(screen.getByText('Offer Page')).toBeInTheDocument();

  });

  it('Must render "NotFound" when user navigate to non-existent route', () => {
    mockHistory.push('/unknown-route');

    const withHistoryComponent = withHistory(<App />, mockHistory);
    const { withStoreComponent } = withStore(
      withHistoryComponent,
      makeFakeStore()
    );

    render(withStoreComponent);

    expect(screen.getByText(/Страница не найдена\.\.\./i)).toBeInTheDocument();

  });
});
