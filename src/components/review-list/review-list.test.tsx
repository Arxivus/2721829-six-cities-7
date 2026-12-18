import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import ReviewList from './review-list';
import { Review } from '../../types/types';

vi.mock('../review/review', () => ({
  ReviewItem: ({ id, comment }: { id: string; comment: string }) => (
    <li data-testid="review-item">{id} — {comment}</li>
  ),

}));

const mockReviews = [
  { id: '1', comment: 'First review', date: '2024-01-01' },
  { id: '2', comment: 'Second review', date: '2024-02-01' },

] as Review[];

afterEach(cleanup);

describe('ReviewList component', () => {
  it('Must render a list with an item for each review', () => {
    render(<ReviewList reviews={mockReviews} />);

    expect(screen.getByRole('list')).toHaveClass('reviews__list');
    expect(screen.getAllByTestId('review-item')).toHaveLength(mockReviews.length);
    expect(screen.getByText(/First review/)).toBeInTheDocument();
    expect(screen.getByText(/Second review/)).toBeInTheDocument();
  });

  it('Must render an empty list when reviews array is empty', () => {
    render(<ReviewList reviews={[]} />);

    expect(screen.getByRole('list')).toHaveClass('reviews__list');
    expect(screen.queryAllByTestId('review-item')).toHaveLength(0);
  });

  it('Must sort reviews by date from newest to oldest', () => {
    const reviews = [
      { id: 'old', comment: 'Old', date: '2024-01-01' },
      { id: 'new', comment: 'New', date: '2024-06-01' },
      { id: 'mid', comment: 'Mid', date: '2024-03-01' },

    ] as Review[];

    render(<ReviewList reviews={reviews} />);

    const items = screen.getAllByTestId('review-item');
    expect(items[0]).toHaveTextContent('new');
    expect(items[1]).toHaveTextContent('mid');
    expect(items[2]).toHaveTextContent('old');
  });

  it('Must render no more than 10 reviews', () => {
    const reviews = Array.from({ length: 15 }, (_, i) => ({
      id: `r${i}`,
      comment: `comment-${i}`,
      date: `2024-01-${String(i + 1).padStart(2, '0')}`,

    })) as Review[];

    render(<ReviewList reviews={reviews} />);

    expect(screen.getAllByTestId('review-item')).toHaveLength(10);
  });

  it('Must keep the 10 newest reviews when there are more than 10', () => {
    const reviews = Array.from({ length: 15 }, (_, i) => ({
      id: `r${i}`,
      comment: `comment-${i}`,
      date: `2024-01-${String(i + 1).padStart(2, '0')}`,

    })) as Review[];

    render(<ReviewList reviews={reviews} />);

    const items = screen.getAllByTestId('review-item');
    expect(items[0]).toHaveTextContent('r14');
    expect(items[9]).toHaveTextContent('r5');
  });
});
