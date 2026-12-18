import { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { Router } from 'react-router-dom';
import { MemoryHistory } from 'history';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../store/root-reducer';
import { RootState } from '../store/store';

const withHistory = (
  component: ReactNode,
  history: MemoryHistory

) => (
  <Router
    location={history.location}
    navigator={history}
  >
    {component}
  </Router>
);

const withStore = (
  component: ReactNode,
  initialState: Partial<RootState>

) => {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: initialState as RootState,

  });

  return {
    withStoreComponent: <Provider store={store}>{component}</Provider>,
    mockStore: store,
  };
};

export {
  withHistory,
  withStore
};
