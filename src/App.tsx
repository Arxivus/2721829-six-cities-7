import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainPage from './pages/main/main';
import NotFound from './pages/not-found/not-found';
import Login from './pages/login/login';
import Favorites from './pages/favorites/favorites';
import Offer from './pages/offer/offer';
import PrivateRoute from './components/private-route/private-route';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useSelector } from "react-redux/es/hooks/useSelector";
import { fetchAuthAction, fetchFavoritesAction, fetchOffersAction } from './store/api-actions';
import { RootState, AppDispatch } from './store/index';


const AppPaths = {
  Main: '/',
  Login: '/login',
  Favorites: '/favorites',
  Offer: '/offer/:offerId',
  NotFound: '*'

} as const


const App = () => {

  const dispatch = useDispatch<AppDispatch>()

  useEffect(() => {
    dispatch(fetchOffersAction())
    dispatch(fetchAuthAction())
    dispatch(fetchFavoritesAction())

  }, [dispatch])

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path={AppPaths.Main}
          element={<MainPage/>}
        />
        <Route
          path={AppPaths.Login}
          element={<Login />}
        />
        <Route
          path={AppPaths.Favorites}
          element={
            <PrivateRoute>
              <Favorites />
            </PrivateRoute>
          }
        />
        <Route
          path={AppPaths.Offer}
          element={<Offer />}
        />
        <Route
          path='*'
          element={<NotFound />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export {
  App,
  AppPaths
}
