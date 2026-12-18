import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import NotFound from './not-found';
import { AppPaths } from '../../app/app';

afterEach(cleanup);

const renderNotFound = () =>
  render(
    <MemoryRouter>
      <NotFound />
    </MemoryRouter>
  );

describe('NotFound component', () => {
  it('Must render not found message', () => {
    renderNotFound();

    expect(screen.getByRole('heading', { name: 'Страница не найдена...' })).toBeInTheDocument();
  });

  it('Must render link back to main page', () => {
    renderNotFound();
    const link = screen.getByRole('link', { name: /вернуться на главную/i });

    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', AppPaths.Main);
  });

  it('Must render container with notfound class', () => {
    const { container } = renderNotFound();

    expect(container.querySelector('.page__notfound')).toBeInTheDocument();
  });
});
