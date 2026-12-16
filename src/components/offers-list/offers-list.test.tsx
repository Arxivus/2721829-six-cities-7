import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import OffersList from './offers-list';
import { Offer } from '../../types/types';

vi.mock('../offer-card/offer-card', () => ({
    default: ({ offer, isStyleFavorite, onFavoriteChange }: {
        offer: Offer
        isStyleFavorite?: boolean
        onFavoriteChange?: (id: string, isFavorite: boolean) => void
    }) => (
        <div data-testid="offer-card">
            {offer.id}
            <span data-testid={`favorite-${offer.id}`}>{String(offer.isFavorite)}</span>
            <button
                data-testid={`toggle-${offer.id}`}
                onClick={() => onFavoriteChange?.(offer.id, !offer.isFavorite)}
            >
                toggle
            </button>
            {isStyleFavorite && <span data-testid={`favorite-style-${offer.id}`} />}
        </div>
    ),
}))

const mockOffers = [
    { id: '1' },
    { id: '2' },
    { id: '3' },
] as Offer[]

afterEach(cleanup)

describe('OffersList component', () => {
    it('Must render an OfferCard for each offer', () => {
        render(<OffersList offers={mockOffers} />)

        expect(screen.getAllByTestId('offer-card')).toHaveLength(mockOffers.length)
        expect(screen.getByText('1')).toBeInTheDocument()
        expect(screen.getByText('2')).toBeInTheDocument()
        expect(screen.getByText('3')).toBeInTheDocument()
    })

    it('Must render nothing for an empty offers array', () => {
        render(<OffersList offers={[]} />)

        expect(screen.queryAllByTestId('offer-card')).toHaveLength(0)
        expect(screen.queryByText('Предложения не найдены')).not.toBeInTheDocument()
    })

    it('Must render fallback message when offers is undefined', () => {
        render(<OffersList />)

        expect(screen.getByText('Предложения не найдены')).toBeInTheDocument()
        expect(screen.queryAllByTestId('offer-card')).toHaveLength(0)
    })

    it('Must pass isStyleFavorite prop to each OfferCard', () => {
        render(<OffersList offers={mockOffers} isStyleFavorite={true} />)

        mockOffers.forEach((offer) => {
            expect(screen.getByTestId(`favorite-style-${offer.id}`)).toBeInTheDocument()
        })
    })

    it('Must update offer isFavorite state when onFavoriteChange is called', () => {
        render(<OffersList offers={mockOffers} />)

        expect(screen.getByTestId('favorite-1')).toHaveTextContent('undefined')

        fireEvent.click(screen.getByTestId('toggle-1'))

        expect(screen.getByTestId('favorite-1')).toHaveTextContent('true')
    })

    it('Must update only the targeted offer on favorite change', () => {
        render(<OffersList offers={mockOffers} />)

        fireEvent.click(screen.getByTestId('toggle-2'))

        expect(screen.getByTestId('favorite-2')).toHaveTextContent('true')
        expect(screen.getByTestId('favorite-1')).toHaveTextContent('undefined')
        expect(screen.getByTestId('favorite-3')).toHaveTextContent('undefined')
    })

    it('Must keep cards rendered after favorite change', () => {
        render(<OffersList offers={mockOffers} />)

        fireEvent.click(screen.getByTestId('toggle-1'))

        expect(screen.getAllByTestId('offer-card')).toHaveLength(mockOffers.length)
    })
})