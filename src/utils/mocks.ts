import { AuthorizationStatus, cities } from '../const';
import type { RootState } from '../store/store';
import { Location, Offer, City, Review } from '../types/types';

const mockLocation: Location = {
    latitude: 50.500000,
    longitude: 4.400000,
    zoom: 10,
}

const mockCity = {
  name: 'Paris',
  location: {
    latitude: 48.8566,
    longitude: 2.3522,
    zoom: 10,
  },
} as City

const makeMockOffer = (initialState: Partial<Offer> = {}): Offer => ({
    id: '1',
    title: 'Offer 1',
    type: 'apartment',
    price: 100,
    rating: 4.5,
    isFavorite: false,
    isPremium: false,
    location: mockLocation,
    ...initialState,

} as Offer)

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

const makeFakeStore = (
    initialState: Partial<RootState> = {}

): RootState =>
({
    offers: {
        city: cities[0],
        offers: [],
        filteredOffers: [],
        favoriteOffers: [],
        activeMarker: undefined,
        isLoadingOffers: false,
    },
    userInfo: {
        authorizationStatus: AuthorizationStatus.Unknown,
        user: undefined,
    },
    ...initialState,

} as RootState)


export {
    mockLocation,
    mockCity,
    mockReview,
    makeMockOffer,
    makeFakeStore
}