import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { ReviewItem } from './review';
import { Review } from '../../types/types';


const mockReview = {
    id: 'r1',
    date: '2024-05-15',
    user: {
        name: 'Alice',
        avatarUrl: 'img/avatar-alice.png',
    },
    comment: 'Great place to stay!',
    rating: 4,

} as Review

afterEach(cleanup)


describe('ReviewItem component', () => {
    it('Must render review item with user info, comment, rating and date', () => {
        render(<ReviewItem {...mockReview} />)

        expect(screen.getByRole('listitem')).toHaveClass('reviews__item')
    })

    it('Must render user name and avatar', () => {
        render(<ReviewItem {...mockReview} />)

        expect(screen.getByText('Alice')).toBeInTheDocument()
        const avatar = screen.getByAltText('Reviews avatar')
        expect(avatar).toHaveAttribute('src', 'img/avatar-alice.png')
        expect(avatar).toHaveAttribute('width', '54')
        expect(avatar).toHaveAttribute('height', '54')
    })

    it('Must render review comment', () => {
        render(<ReviewItem {...mockReview} />)

        expect(screen.getByText('Great place to stay!')).toBeInTheDocument()
    })

    it('Must render rating stars width based on rating', () => {
        render(<ReviewItem {...mockReview} rating={4} />)

        const stars = document.querySelector('.reviews__stars span') as HTMLElement
        expect(stars).toHaveStyle({ width: '80%' })
    })

    it('Must round rating when calculating stars width', () => {
        render(<ReviewItem {...mockReview} rating={3.6} />)

        const stars = document.querySelector('.reviews__stars span') as HTMLElement
        expect(stars).toHaveStyle({ width: '80%' })
    })

    it('Must render formatted date and dateTime attribute', () => {
        render(<ReviewItem {...mockReview} date="2024-05-15" />)

        const time = screen.getByText('May 15')
        expect(time).toBeInTheDocument()
        expect(time).toHaveAttribute('datetime', '2024-05-15')
    })

    it('Must render review as list item with correct class', () => {
        render(<ReviewItem {...mockReview} />)

        expect(screen.getByRole('listitem')).toHaveClass('reviews__item')
    })
})