import { Routes, Route } from 'react-router-dom';
import MainPage from '../pages/main/main';
import NotFound from '../pages/not-found/not-found';
import Login from '../pages/login/login';
import Favorites from '../pages/favorites/favorites';
import Offer from '../pages/offer/offer';
import PrivateRoute from '../components/private-route/private-route';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { fetchAuthAction, fetchFavoritesAction, fetchOffersAction } from '../store/api-actions/api-actions';
import { AppDispatch } from '../store/store';


const AppPaths = {
  Main: '/',
  Login: '/login',
  Favorites: '/favorites',
  Offer: '/offer/:offerId',
  NotFound: '*'

} as const;


const App = () => {

  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    dispatch(fetchOffersAction());
    dispatch(fetchAuthAction());
    dispatch(fetchFavoritesAction());

  }, [dispatch]);

  return (
    <Routes>
      <Route
        path={AppPaths.Main}
        element={<MainPage />}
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
  );
};

export {
  App,
  AppPaths
};
