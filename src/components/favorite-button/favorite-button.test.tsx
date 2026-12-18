import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import FavoriteButton from './favorite-button';
import { AppPaths } from '../../app/app';
import * as apiActions from '../../store/api-actions/api-actions';
import { makeFakeStore, makeMockOffer } from '../../utils/mocks';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const mockOffer = makeMockOffer({
  id: 'offer-1',
  isFavorite: false,
});

const createStore = () => configureStore({
  reducer: (s: ReturnType<typeof makeFakeStore> = makeFakeStore()) => s
});

afterEach(cleanup);

const renderButton = (props: Partial<React.ComponentProps<typeof FavoriteButton>> = {}) => {
  const store = createStore();
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <FavoriteButton
          elementName="place-card"
          offer={mockOffer}
          isAutorized
          isBig={false}
          {...props}
        />
      </MemoryRouter>
    </Provider>
  );
};

describe('FavoriteButton', () => {

  it('Must render button with correct classes', () => {
    renderButton();
    const button = screen.getByRole('button');

    expect(button).toBeInTheDocument();
    expect(button).toHaveClass('place-card__bookmark-button');
    expect(button).toHaveClass('button');
  });

  it('Must add active class when offer isFavorite is true', () => {
    renderButton({ offer: { ...mockOffer, isFavorite: true } });

    expect(screen.getByRole('button')).toHaveClass('place-card__bookmark-button--active');
  });

  it('Must navigate to login when user is not authorized', () => {
    renderButton({ isAutorized: false });
    fireEvent.click(screen.getByRole('button'));

    expect(mockNavigate).toHaveBeenCalledWith(AppPaths.Login);
  });

  it('Must dispatch addToFavorites with status 1 when offer is not favorite', () => {
    const dispatchSpy = vi.spyOn(apiActions, 'addToFavorites');
    renderButton({ offer: { ...mockOffer, isFavorite: false } });
    fireEvent.click(screen.getByRole('button'));

    expect(dispatchSpy).toHaveBeenCalledWith({ id: 'offer-1', status: 1 });
  });

  it('Must dispatch addToFavorites with status 0 when offer is favorite', () => {
    const dispatchSpy = vi.spyOn(apiActions, 'addToFavorites');
    renderButton({ offer: { ...mockOffer, isFavorite: true } });
    fireEvent.click(screen.getByRole('button'));

    expect(dispatchSpy).toHaveBeenCalledWith({ id: 'offer-1', status: 0 });
  });

  it('Must call onFavoriteChange callback with toggled isFavorite value', () => {
    const onFavoriteChange = vi.fn();
    renderButton({ offer: { ...mockOffer, isFavorite: false }, onFavoriteChange });
    fireEvent.click(screen.getByRole('button'));

    expect(onFavoriteChange).toHaveBeenCalledWith('offer-1', true);
  });

  it('Must not navigate or dispatch when unauthorized click happens', () => {
    const dispatchSpy = vi.spyOn(apiActions, 'addToFavorites');
    renderButton({ isAutorized: false });
    fireEvent.click(screen.getByRole('button'));

    expect(dispatchSpy).not.toHaveBeenCalled();
  });
});
