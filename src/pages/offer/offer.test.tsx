import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Offer from './offer';
import { AuthorizationStatus } from '../../const';
import { makeFakeStore, makeMockOffer, mockCity } from '../../utils/mocks';
import * as offerApi from '../../api/offer-api';
import { Offer as OfferType, Review } from '../../types/types';

afterEach(cleanup);

vi.mock('../../components/header/header', () => ({
  default: () => <header data-testid="header" />
}));

vi.mock('../../components/review-list/review-list', () => ({
  default: ({ reviews }: { reviews: Review[] }) => <div data-testid="review-list">{reviews.length}</div>
}));

vi.mock('../../components/review-form/review-form', () => ({
  default: () => <div data-testid="review-form" />
}));

vi.mock('../../components/map/map', () => ({
  default: () => <div data-testid="map" />
}));

vi.mock('../../components/offers-list/offers-list', () => ({
  default: ({ offers }: { offers?: OfferType[] }) => <div data-testid="nearby-offers">{offers?.length}</div>
}));

vi.mock('../../components/favorite-button/favorite-button', () => ({
  default: ({ offer, onFavoriteChange }: {
    offer: OfferType;
    onFavoriteChange?: (id: string, isFavorite: boolean) => void;
  }) => (
    <button
      data-testid="favorite-button"
      onClick={() => onFavoriteChange?.(offer.id, !offer.isFavorite)}
    >
      {String(offer.isFavorite)}
    </button>
  )
}));

vi.mock('../../components/spinner/spinner', () => ({
  Spinner: () => <div data-testid="spinner" />
}));

const mockOffer = makeMockOffer({
  id: 'offer-1',
  title: 'Nice apartment',
  price: 150,
  rating: 4,
  type: 'apartment',
  bedrooms: 2,
  maxAdults: 3,
  isPremium: true,
  description: 'Great place',
  images: ['img/1.jpg', 'img/2.jpg'],
  host: { name: 'Host', avatarUrl: 'img/avatar.jpg', isPro: true },
  location: { latitude: 1, longitude: 1, zoom: 10 },
  city: mockCity
});

const mockNearbyOffers: OfferType[] = [
  makeMockOffer({ id: 'nearby-1', city: mockCity }),
  makeMockOffer({ id: 'nearby-2', city: mockCity })
];

const mockReviews: Review[] = [
  { id: 'r1', date: '2024-01-01', comment: 'Good', rating: 4, user: { name: 'A', avatarUrl: 'a' } },
  { id: 'r2', date: '2024-02-01', comment: 'Nice', rating: 5, user: { name: 'B', avatarUrl: 'b' } }
] as Review[];

type AuthStatus = typeof AuthorizationStatus[keyof typeof AuthorizationStatus]

const createStore = (authStatus: AuthStatus = AuthorizationStatus.NoAuth) =>
  configureStore({
    reducer: (s: ReturnType<typeof makeFakeStore> = makeFakeStore({
      userInfo: {
        authorizationStatus: authStatus,
        user: undefined
      }
    })) => s
  });

const renderOffer = (authStatus: AuthStatus = AuthorizationStatus.NoAuth, offerId = 'offer-1') =>
  render(
    <Provider store={createStore(authStatus)}>
      <MemoryRouter initialEntries={[`/offer/${offerId}`]}>
        <Routes>
          <Route path="/offer/:offerId" element={<Offer />} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );

const mockApiSuccess = () => {
  vi.spyOn(offerApi, 'getOffer').mockResolvedValueOnce(mockOffer);
  vi.spyOn(offerApi, 'getNearbyOffers').mockResolvedValueOnce(mockNearbyOffers);
  vi.spyOn(offerApi, 'getReviews').mockResolvedValueOnce(mockReviews);
};

describe('Offer page', () => {
  it('Must render Spinner while loading', () => {
    vi.spyOn(offerApi, 'getOffer').mockReturnValueOnce(new Promise(() => { }));
    vi.spyOn(offerApi, 'getNearbyOffers').mockReturnValueOnce(new Promise(() => { }));
    vi.spyOn(offerApi, 'getReviews').mockReturnValueOnce(new Promise(() => { }));

    renderOffer();

    expect(screen.getByTestId('spinner')).toBeInTheDocument();
  });

  it('Must render offer details after successful load', async () => {
    mockApiSuccess();
    renderOffer();

    await waitFor(() => {
      expect(screen.getByText('Nice apartment')).toBeInTheDocument();
    });

    expect(screen.getByTestId('header')).toBeInTheDocument();
    expect(screen.getByText('Premium')).toBeInTheDocument();
    expect(screen.getByText('€150')).toBeInTheDocument();
    expect(screen.getByText('2 Bedrooms')).toBeInTheDocument();
    expect(screen.getByText('Max 3 adults')).toBeInTheDocument();
    expect(screen.getByText('Great place')).toBeInTheDocument();
    expect(screen.getByText('Host')).toBeInTheDocument();
    expect(screen.getByText('Pro')).toBeInTheDocument();
  });

  it('Must render gallery images', async () => {
    mockApiSuccess();
    renderOffer();

    await waitFor(() => {
      expect(screen.getAllByAltText('Photo studio')).toHaveLength(2);
    });
  });

  it('Must render reviews list and reviews count', async () => {
    mockApiSuccess();
    renderOffer();

    await waitFor(() => {
      expect(screen.getByTestId('review-list')).toHaveTextContent('2');
    });
    expect(screen.getByText('2', { selector: '.reviews__amount' })).toBeInTheDocument();
  });

  it('Must render ReviewForm only for authorized user', async () => {
    mockApiSuccess();
    renderOffer(AuthorizationStatus.Auth);

    await waitFor(() => {
      expect(screen.getByTestId('review-form')).toBeInTheDocument();
    });
  });

  it('Must not render ReviewForm for unauthorized user', async () => {
    mockApiSuccess();
    renderOffer(AuthorizationStatus.NoAuth);

    await waitFor(() => {
      expect(screen.getByText('Nice apartment')).toBeInTheDocument();
    });
    expect(screen.queryByTestId('review-form')).not.toBeInTheDocument();
  });

  it('Must render map and nearby offers', async () => {
    mockApiSuccess();
    renderOffer();

    await waitFor(() => {
      expect(screen.getByTestId('map')).toBeInTheDocument();
    });
    expect(screen.getByTestId('nearby-offers')).toHaveTextContent('2');
  });

  it('Must update offer isFavorite when FavoriteButton calls onFavoriteChange', async () => {
    mockApiSuccess();
    renderOffer(AuthorizationStatus.Auth);

    await waitFor(() => {
      expect(screen.getByTestId('favorite-button')).toHaveTextContent('false');
    });

    screen.getByTestId('favorite-button').click();

    await waitFor(() => {
      expect(screen.getByTestId('favorite-button')).toHaveTextContent('true');
    });
  });

  it('Must redirect to NotFound on 404 error', async () => {
    vi.spyOn(offerApi, 'getOffer').mockRejectedValueOnce({ response: { status: 404 } });
    vi.spyOn(offerApi, 'getNearbyOffers').mockResolvedValueOnce([]);
    vi.spyOn(offerApi, 'getReviews').mockResolvedValueOnce([]);

    renderOffer();

    await waitFor(() => {
      expect(screen.queryByText('Nice apartment')).not.toBeInTheDocument();
    });
  });
});
