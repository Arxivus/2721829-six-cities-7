import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import OfferCard from './offer-card';
import { AuthorizationStatus } from '../../const';
import { makeFakeStore, makeMockOffer } from '../../utils/mocks';
import * as offersReducer from '../../store/offers-process/offers-reducer';


const createStore = (state: ReturnType<typeof makeFakeStore>) =>
    configureStore({
        reducer: (s = state) => s,
    })

const renderCard = (
    offer = makeMockOffer(),
    state = makeFakeStore(),
    props: Partial<React.ComponentProps<typeof OfferCard>> = {}
) =>
    render(
        <Provider store={createStore(state)}>
            <MemoryRouter>
                <OfferCard offer={offer} {...props} />
            </MemoryRouter>
        </Provider>
    )

afterEach(cleanup)

describe('OfferCard component', () => {
    it('Must render offer title, price and capitalized type', () => {
        const offer = makeMockOffer({ title: 'Nice apartment', price: 150, type: 'apartment' })
        renderCard(offer)

        expect(screen.getByText('Nice apartment')).toBeInTheDocument()
        expect(screen.getByText('€150')).toBeInTheDocument()
        expect(screen.getByText('Apartment')).toBeInTheDocument()
    })

    it('Must render link to offer page', () => {
        const offer = makeMockOffer({ id: 'offer-42' })
        renderCard(offer)

        expect(screen.getByRole('link')).toHaveAttribute('href', '/offer/offer-42')
    })

    it('Must render Premium mark only when offer isPremium', () => {
        renderCard(makeMockOffer({ isPremium: true }))
        expect(screen.getByText('Premium')).toBeInTheDocument()

        cleanup()

        renderCard(makeMockOffer({ isPremium: false }))
        expect(screen.queryByText('Premium')).not.toBeInTheDocument()
    })

    it('Must render preview image with correct src and width', () => {
        const offer = makeMockOffer({ previewImage: 'img/test.jpg' })
        renderCard(offer)

        const image = screen.getByAltText('Place image')
        expect(image).toHaveAttribute('src', 'img/test.jpg')
        expect(image).toHaveAttribute('width', '260')
    })

    it('Must apply favorites styles when isStyleFavorite is true', () => {
        renderCard(makeMockOffer(), makeFakeStore(), { isStyleFavorite: true })

        const article = screen.getByRole('article')
        expect(article).toHaveClass('favorites__card')
        expect(screen.getByAltText('Place image')).toHaveAttribute('width', '150')
    })

    it('Must dispatch setActiveMarker with offer location on mouse enter', () => {
        const offer = makeMockOffer()
        const setActiveMarkerSpy = vi.spyOn(offersReducer, 'setActiveMarker')
        renderCard(offer)

        fireEvent.mouseEnter(screen.getByRole('article'))

        expect(setActiveMarkerSpy).toHaveBeenCalledWith(offer.location)
        setActiveMarkerSpy.mockRestore()
    })

    it('Must dispatch setActiveMarker undefined on mouse leave when marker matches', () => {
        const offer = makeMockOffer()
        const setActiveMarkerSpy = vi.spyOn(offersReducer, 'setActiveMarker')
        renderCard(offer, makeFakeStore({
            offers: {
                ...makeFakeStore().offers,
                activeMarker: offer.location,
            },
        }))

        fireEvent.mouseLeave(screen.getByRole('article'))

        expect(setActiveMarkerSpy).toHaveBeenCalledWith(undefined)
        setActiveMarkerSpy.mockRestore()
    })

    it('Must not dispatch setActiveMarker on mouse leave when marker does not match', () => {
        const offer = makeMockOffer()
        const setActiveMarkerSpy = vi.spyOn(offersReducer, 'setActiveMarker')
        renderCard(offer, makeFakeStore({
            offers: {
                ...makeFakeStore().offers,
                activeMarker: { latitude: 1, longitude: 1, zoom: 10 },
            },
        }))

        fireEvent.mouseLeave(screen.getByRole('article'))

        expect(setActiveMarkerSpy).not.toHaveBeenCalled()
        setActiveMarkerSpy.mockRestore()
    })

    it('Must render FavoriteButton with correct authorization state', () => {
        renderCard(makeMockOffer(), makeFakeStore({
            userInfo: {
                authorizationStatus: AuthorizationStatus.Auth,
                user: { email: 'test@example.com' } as any,
            },
        }))

        expect(screen.getByRole('button')).toBeInTheDocument()
    })
})