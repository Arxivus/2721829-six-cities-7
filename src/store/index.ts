import { configureStore } from "@reduxjs/toolkit";
import { createAPI } from "../api/api";
import { rootReducer } from "./root-reducer";

const apiAxios = createAPI()

const offersStore = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            thunk: {
                extraArgument: apiAxios
            },
        })
})

type RootState = ReturnType<typeof offersStore.getState>
type AppDispatch = typeof offersStore.dispatch

export {
    offersStore,
    type RootState,
    type AppDispatch,
    apiAxios
}