import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import PrivateRoute from './private-route';
import { AppPaths } from '../../app/app';
import { AuthorizationStatus } from '../../const';
import { useSelector } from 'react-redux';

vi.mock('react-redux', () => ({
  useSelector: vi.fn(),
}));

afterEach(cleanup);

const mockedUseSelector = vi.mocked(useSelector);

const renderPrivateRoute = () =>
  render(
    <MemoryRouter initialEntries={[AppPaths.Favorites]}>
      <Routes>
        <Route
          path={AppPaths.Favorites}
          element={
            <PrivateRoute>
              <div>Private content</div>
            </PrivateRoute>
          }
        />
        <Route path={AppPaths.Login} element={<div>Login page</div>} />
      </Routes>
    </MemoryRouter>
  );

describe('PrivateRoute component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('Must render children when user is authorized', () => {
    mockedUseSelector.mockReturnValue(AuthorizationStatus.Auth);
    renderPrivateRoute();

    expect(screen.getByText('Private content')).toBeInTheDocument();
  });

  it('Must redirect to login page when user is not authorized', () => {
    mockedUseSelector.mockReturnValue(AuthorizationStatus.NoAuth);

    renderPrivateRoute();

    expect(screen.getByText('Login page')).toBeInTheDocument();
    expect(screen.queryByText('Private content')).not.toBeInTheDocument();

  });

  it('Must redirect to login page when authorization status is unknown', () => {
    mockedUseSelector.mockReturnValue(AuthorizationStatus.Unknown);

    renderPrivateRoute();

    expect(screen.getByText('Login page')).toBeInTheDocument();
    expect(screen.queryByText('Private content')).not.toBeInTheDocument();

  });
});
