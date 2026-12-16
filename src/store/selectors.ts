import { createSelector } from "@reduxjs/toolkit";
import { RootState } from "./store";
import { AuthorizationStatus } from "../const";

const getCity = (state: RootState) => state.offers.city
const getFilteredOffers = (state: RootState) => state.offers.filteredOffers
const getFavoriteOffers = (state: RootState) => state.offers.favoriteOffers
const isLoadingOffers = (state: RootState) => state.offers.isLoadingOffers
const getActiveMarker = (state: RootState) => state.offers.activeMarker
const getAuthorizationStatus = (state: RootState) => state.userInfo.authorizationStatus
const getUser = (state: RootState) => state.userInfo.user
const checkIsAuthorized = (state: RootState) => state.userInfo.authorizationStatus === AuthorizationStatus.Auth


const selectOffersByCity = createSelector( [getFilteredOffers, getCity],
    (filteredOffers, city) => {
        if (!city) return filteredOffers

        return filteredOffers.filter((offer) => offer.city.name === city.name);
    }
)

const selectOffersForMap = createSelector([selectOffersByCity],
  (offers) => {
    return offers.slice(0, 3);
  }
)

export {
    getActiveMarker,
    getFilteredOffers,
    isLoadingOffers,
    getAuthorizationStatus,
    getUser,
    checkIsAuthorized,
    getCity,
    getFavoriteOffers,
    selectOffersForMap,
    selectOffersByCity,
}