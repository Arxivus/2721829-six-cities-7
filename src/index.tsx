import ReactDOM from 'react-dom/client';
import { App } from './app/app';
import { Provider } from 'react-redux';
import { offersStore } from './store/store';
import { BrowserRouter } from 'react-router-dom';


const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <Provider store={offersStore}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </Provider>
);
