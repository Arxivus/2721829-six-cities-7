import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import Favorites from './favorites';
import { AppPaths } from '../../app/app';
import { cities } from '../../const';
import { makeFakeStore, makeMockOffer, mockCity } from '../../utils/mocks';
import { Offer } from '../../types/types';

afterEach(cleanup);

vi.mock('../../components/header/header', () => ({
  default: () => <header data-testid="header" />
}));

vi.mock('../favorites-empty/favorites-empty', () => ({
  default: () => <div data-testid="favorites-empty" />
}));

vi.mock('../../components/offers-list/offers-list', () => ({
  default: ({ offers, isStyleFavorite }: { offers: Offer[]; isStyleFavorite?: boolean }) => (
    <div data-testid="offers-list">
      <span data-testid="offers-count">{offers.length}</span>
      <span data-testid="offers-style">{String(isStyleFavorite)}</span>
      {offers.map((o) => (
        <span key={o.id} data-testid={`offer-${o.id}`}>{o.id}</span>
      ))}
    </div>
  )
}));

const createStore = (favoriteOffers: Offer[]) =>
  configureStore({
    reducer: (s: ReturnType<typeof makeFakeStore> = makeFakeStore({
      offers: {
        ...makeFakeStore().offers,
        favoriteOffers
      }
    })) => s
  });

const renderFavorites = (favoriteOffers: Offer[]) =>
  render(
    <Provider store={createStore(favoriteOffers)}>
      <MemoryRouter>
        <Favorites />
      </MemoryRouter>
    </Provider>
  );

const parisOffer = makeMockOffer({ id: 'paris-1', city: cities[0] });
const amsterdamOffer = makeMockOffer({
  id: 'ams-1',
  city: { ...mockCity, name: 'Amsterdam' }
});

describe('Favorites page', () => {
  it('Must render FavoritesEmpty when there are no favorite offers', () => {
    renderFavorites([]);

    expect(screen.getByTestId('favorites-empty')).toBeInTheDocument();
    expect(screen.queryByTestId('header')).not.toBeInTheDocument();
    expect(screen.queryByText('Saved listing')).not.toBeInTheDocument();
  });

  it('Must render header, title and footer when there are favorite offers', () => {
    renderFavorites([parisOffer]);

    expect(screen.getByTestId('header')).toBeInTheDocument();
    expect(screen.getByText('Saved listing')).toBeInTheDocument();
    expect(screen.getByAltText('6 cities logo')).toBeInTheDocument();
  });

  it('Must render offers list with isStyleFavorite true', () => {
    renderFavorites([parisOffer]);

    expect(screen.getByTestId('offers-list')).toBeInTheDocument();
    expect(screen.getByTestId('offers-style')).toHaveTextContent('true');
  });

  it('Must group favorite offers by city and render only non-empty cities', () => {
    renderFavorites([parisOffer, amsterdamOffer]);

    expect(screen.getByText('Paris')).toBeInTheDocument();
    expect(screen.getByText('Amsterdam')).toBeInTheDocument();
    expect(screen.getAllByTestId('offers-list')).toHaveLength(2);
  });

  it('Must not render city block for cities without favorite offers', () => {
    renderFavorites([parisOffer]);

    expect(screen.getByText('Paris')).toBeInTheDocument();
    expect(screen.queryByText('Amsterdam')).not.toBeInTheDocument();
  });

  it('Must render link to main page for each city block', () => {
    renderFavorites([parisOffer]);

    const cityLink = screen.getByRole('link', { name: 'Paris' });

    expect(cityLink).toHaveAttribute('href', AppPaths.Main);
  });

  it('Must pass only offers of the corresponding city to each OffersList', () => {
    renderFavorites([parisOffer, amsterdamOffer]);

    const lists = screen.getAllByTestId('offers-list');

    expect(lists).toHaveLength(2);
    expect(screen.getByTestId('offer-paris-1')).toBeInTheDocument();
    expect(screen.getByTestId('offer-ams-1')).toBeInTheDocument();
  });
});
