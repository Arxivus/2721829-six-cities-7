import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import MainPage from './main';
import { cities, filterVariants } from '../../const';
import { makeFakeStore, makeMockOffer } from '../../utils/mocks';
import * as offersReducer from '../../store/offers-reducer/offers-reducer';
import { City, Offer } from '../../types/types';

afterEach(cleanup);

vi.mock('../../components/header/header', () => ({
  default: () => <header data-testid="header" />
}));

vi.mock('../../components/cities-list/cities-list', () => ({
  default: ({ cities: citiesList, currentCity, changeCurrentCity }: {
        cities: City[];
        currentCity?: City;
        changeCurrentCity: (city: City | undefined) => void;
    }) => (
    <div data-testid="cities-list">
      <span data-testid="current-city">{currentCity?.name}</span>
      <button onClick={() => changeCurrentCity(citiesList[1])}>change city</button>
    </div>
  )
}));

vi.mock('../../components/filter-variants/filter-variants', () => ({
  FilterVariants: ({ filterBy }: { filterBy: (variant: string) => void }) => (
    <button data-testid="filter-button" onClick={() => filterBy(filterVariants[1])}>
            filter
    </button>
  )
}));

vi.mock('../../components/offers-list/offers-list', () => ({
  default: ({ offers }: { offers?: Offer[] }) => (
    <div data-testid="offers-list">
      {offers?.map((o) => (
        <span key={o.id} data-testid={`offer-${o.id}`}>{o.id}</span>
      ))}
    </div>
  )
}));

vi.mock('../../components/spinner/spinner', () => ({
  Spinner: () => <div data-testid="spinner" />
}));

vi.mock('../../components/map/map', () => ({
  default: () => <div data-testid="map" />
}));

vi.mock('../main-empty/main-empty', () => ({
  default: () => <div data-testid="main-empty" />
}));

const createStore = (state = makeFakeStore()) =>
  configureStore({
    reducer: (s: ReturnType<typeof makeFakeStore> = state) => s
  });

const renderMain = (state = makeFakeStore()) =>
  render(
    <Provider store={createStore(state)}>
      <MemoryRouter>
        <MainPage />
      </MemoryRouter>
    </Provider>
  );

const stateWithOffers = (offersCount = 2, isLoading = false) => {
  const currentCity = cities[0];
  const offers = Array.from({ length: offersCount }, (_, i) =>
    makeMockOffer({ id: `${i}`, city: { ...currentCity } })
  );
  return makeFakeStore({
    offers: {
      ...makeFakeStore().offers,
      city: currentCity,
      filteredOffers: offers,
      isLoadingOffers: isLoading
    }
  });
};

describe('MainPage', () => {
  it('Must render MainEmpty when there are no offers in current city', () => {
    renderMain(makeFakeStore());

    expect(screen.getByTestId('main-empty')).toBeInTheDocument();
    expect(screen.queryByTestId('header')).not.toBeInTheDocument();
  });

  it('Must render header, cities list, filter, offers list and map when offers exist', () => {
    renderMain(stateWithOffers());

    expect(screen.getByTestId('header')).toBeInTheDocument();
    expect(screen.getByTestId('cities-list')).toBeInTheDocument();
    expect(screen.getByTestId('filter-button')).toBeInTheDocument();
    expect(screen.getByTestId('offers-list')).toBeInTheDocument();
    expect(screen.getByTestId('map')).toBeInTheDocument();
  });

  it('Must render places count and current city name', () => {
    renderMain(stateWithOffers(3));

    expect(screen.getByText(/3 places to stay in/i)).toBeInTheDocument();
    expect(screen.getByText(cities[0].name)).toBeInTheDocument();
  });

  it('Must render Spinner instead of OffersList while loading', () => {
    renderMain(stateWithOffers(2, true));

    expect(screen.getByTestId('spinner')).toBeInTheDocument();
    expect(screen.queryByTestId('offers-list')).not.toBeInTheDocument();
  });

  it('Must dispatch changeCity when city is changed', () => {
    const changeCitySpy = vi.spyOn(offersReducer, 'changeCity');
    renderMain(stateWithOffers());

    fireEvent.click(screen.getByText('change city'));

    expect(changeCitySpy).toHaveBeenCalledWith(cities[1]);
    changeCitySpy.mockRestore();
  });

  it('Must dispatch filterOffers when filter is changed', () => {
    const filterOffersSpy = vi.spyOn(offersReducer, 'filterOffers');
    renderMain(stateWithOffers());

    fireEvent.click(screen.getByTestId('filter-button'));

    expect(filterOffersSpy).toHaveBeenCalledWith(filterVariants[1]);
    filterOffersSpy.mockRestore();
  });

  it('Must pass offers of current city to OffersList', () => {
    renderMain(stateWithOffers(2));

    expect(screen.getByTestId('offer-0')).toBeInTheDocument();
    expect(screen.getByTestId('offer-1')).toBeInTheDocument();
  });
});
