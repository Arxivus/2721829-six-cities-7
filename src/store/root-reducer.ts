import { combineReducers } from '@reduxjs/toolkit';
import offersReducer from "./offers-process/offers-reducer";
import userReducer from "./user-process/user-reducer";

const rootReducer = combineReducers({
  offers: offersReducer,
  userInfo: userReducer,

})

type OffersStorage = ReturnType<typeof rootReducer>

export {
  rootReducer,
  type OffersStorage
}