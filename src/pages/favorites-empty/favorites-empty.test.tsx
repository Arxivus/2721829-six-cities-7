import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import FavoritesEmpty from './favorites-empty';
import { AppPaths } from '../../app/app';

afterEach(cleanup);

vi.mock('../../components/header/header', () => ({
  default: () => <header data-testid="header" />,
}));

const renderPage = () =>
  render(
    <MemoryRouter>
      <FavoritesEmpty />
    </MemoryRouter>
  );

describe('FavoritesEmpty component', () => {
  it('Must render page with empty favorites class', () => {
    const { container } = renderPage();

    expect(container.querySelector('.page--favorites-empty')).toBeInTheDocument();
  });

  it('Must render Header', () => {
    renderPage();

    expect(screen.getByTestId('header')).toBeInTheDocument();
  });

  it('Must render empty state title and description', () => {
    renderPage();

    expect(screen.getByText('Nothing yet saved.')).toBeInTheDocument();
    expect(screen.getByText('Save properties to narrow down search or plan your future trips.')).toBeInTheDocument();
    expect(screen.getByText('Favorites (empty)')).toBeInTheDocument();
  });

  it('Must render footer link to main page with logo', () => {
    renderPage();
    const footerLink = screen.getByRole('link', { name: /6 cities logo/i });

    expect(footerLink).toHaveAttribute('href', AppPaths.Main);

    const logo = screen.getByAltText('6 cities logo');

    expect(logo).toHaveAttribute('src', 'img/logo.svg');
    expect(logo).toHaveAttribute('width', '64');
    expect(logo).toHaveAttribute('height', '33');
  });
});
