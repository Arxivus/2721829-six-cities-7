import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import MainEmpty from './main-empty';
import { cities } from '../../const';
import { makeFakeStore } from '../../utils/mocks';
import * as offersReducer from '../../store/offers-reducer/offers-reducer';
import { City } from '../../types/types';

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

const createStore = (state = makeFakeStore()) =>
  configureStore({
    reducer: (s: ReturnType<typeof makeFakeStore> = state) => s
  });

const renderMainEmpty = (state = makeFakeStore()) =>
  render(
    <Provider store={createStore(state)}>
      <MemoryRouter>
        <MainEmpty />
      </MemoryRouter>
    </Provider>
  );

describe('MainEmpty component', () => {
  it('Must render header, cities list and empty state message', () => {
    renderMainEmpty();

    expect(screen.getByTestId('header')).toBeInTheDocument();
    expect(screen.getByTestId('cities-list')).toBeInTheDocument();
    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
  });

  it('Must render current city name in empty state description', () => {
    renderMainEmpty();

    expect(screen.getByText(new RegExp(`We could not find any property available at the moment in ${cities[0].name}`))).toBeInTheDocument();
  });

  it('Must render empty page modifier class', () => {
    const { container } = renderMainEmpty();

    expect(container.querySelector('.page__main--index-empty')).toBeInTheDocument();
  });

  it('Must dispatch changeCity when city is changed', () => {
    const changeCitySpy = vi.spyOn(offersReducer, 'changeCity');
    renderMainEmpty();

    fireEvent.click(screen.getByText('change city'));

    expect(changeCitySpy).toHaveBeenCalledWith(cities[1]);
    changeCitySpy.mockRestore();
  });
});
