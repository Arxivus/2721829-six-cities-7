import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import { AppPaths } from '../../app/app';
import { cities } from '../../const';
import { makeFakeStore } from '../../utils/mocks';
import * as offersReducer from '../../store/offers-reducer/offers-reducer';

type MatchMock = { match: ReturnType<typeof vi.fn> }

type LogInMock = ReturnType<typeof vi.fn> & {
    fulfilled: MatchMock;
    rejected: MatchMock;
    pending: MatchMock;
}

const { mockNavigate, logInMock } = vi.hoisted(() => {
  const navigate = vi.fn();

  const logIn = Object.assign(
    vi.fn(() => () => Promise.resolve({ type: 'fulfilled' })),
    {
      fulfilled: { match: vi.fn(() => true) },
      rejected: { match: vi.fn(() => false) },
      pending: { match: vi.fn(() => false) }
    }
  ) as LogInMock;

  return { mockNavigate: navigate, logInMock: logIn };
});

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    useNavigate: () => mockNavigate
  };
});

vi.mock('../../store/api-actions/api-actions', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../store/api-actions/api-actions')>();
  return {
    ...actual,
    logInAction: logInMock
  };
});

import Login from './login';

afterEach(cleanup);

const createStore = () =>
  configureStore({
    reducer: (s: ReturnType<typeof makeFakeStore> = makeFakeStore()) => s
  });

const renderLogin = () =>
  render(
    <Provider store={createStore()}>
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    </Provider>
  );

const fillForm = (email = 'test@example.com', password = 'password1') => {
  fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: email } });
  fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: password } });
};

const mockLogInAction = (matched = true) => {
  logInMock.mockClear();
  logInMock.fulfilled.match.mockReturnValue(matched);
  return logInMock;
};

describe('Login page', () => {
  it('Must render login form with email, password and submit button', () => {
    renderLogin();

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('Must render header logo link to main page', () => {
    renderLogin();

    const logoLink = screen.getByRole('link', { name: /6 cities logo/i });
    expect(logoLink).toHaveAttribute('href', AppPaths.Main);
  });

  it('Must render random city link to main page', () => {
    renderLogin();

    const cityLink = screen.getByRole('link', { name: new RegExp(cities.map((c) => c.name).join('|')) });
    expect(cityLink).toHaveAttribute('href', AppPaths.Main);
  });

  it('Must update email and password fields on change', () => {
    renderLogin();

    fillForm('user@example.com', 'pass123');

    expect(screen.getByPlaceholderText('Email')).toHaveValue('user@example.com');
    expect(screen.getByPlaceholderText('Password')).toHaveValue('pass123');
  });

  it('Must dispatch logInAction with form data on valid submit', async () => {
    const logInSpy = mockLogInAction(true);

    renderLogin();
    fillForm('test@example.com', 'password1');
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => {
      expect(logInSpy).toHaveBeenCalledWith({ email: 'test@example.com', password: 'password1' });
    });
  });

  it('Must navigate to main page after successful login', async () => {
    mockLogInAction(true);

    renderLogin();
    fillForm('test@example.com', 'password1');
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(AppPaths.Main);
    });
  });

  it('Must not dispatch logInAction when email is invalid', () => {
    const logInSpy = mockLogInAction(true);

    renderLogin();
    fillForm('invalid-email', 'password1');
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(logInSpy).not.toHaveBeenCalled();
  });

  it('Must not dispatch logInAction when password has no digits', () => {
    const logInSpy = mockLogInAction(true);

    renderLogin();
    fillForm('test@example.com', 'password');
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(logInSpy).not.toHaveBeenCalled();
  });

  it('Must dispatch changeCity on random city click', () => {
    const changeCitySpy = vi.spyOn(offersReducer, 'changeCity');

    renderLogin();
    const cityLink = screen.getByRole('link', { name: new RegExp(cities.map((c) => c.name).join('|')) });
    fireEvent.click(cityLink.parentElement!);

    expect(changeCitySpy).toHaveBeenCalled();
    changeCitySpy.mockRestore();
  });
});
