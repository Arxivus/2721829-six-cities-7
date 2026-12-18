import { useSelector } from 'react-redux';
import OffersList from '../../components/offers-list/offers-list';
import { AppPaths } from '../../app/app';
import { Link } from 'react-router-dom';
import Header from '../../components/header/header';
import { getFavoriteOffers } from '../../store/selectors/selectors';
import FavoritesEmpty from '../favorites-empty/favorites-empty';
import { cities } from '../../const';


const Favorites = () => {

  const favoriteOffers = useSelector(getFavoriteOffers);

  return (
    favoriteOffers.length !== 0 ?
      <div className="page">
        <Header />
        <main className="page__main page__main--favorites">
          <div className="page__favorites-container container">
            <section className="favorites">
              <h1 className="favorites__title">Saved listing</h1>
              <ul className="favorites__list">
                {
                  cities.map((city) => {
                    const favoritesByCity = favoriteOffers.filter((offer) => offer.city.name === city.name);

                    if (favoritesByCity.length === 0) {
                      return null;

                    } else {
                      return (
                        <li key={city.name} className="favorites__locations-items">
                          <div className="favorites__locations locations locations--current">
                            <div className="locations__item">
                              <Link to={AppPaths.Main} className="locations__item-link">
                                <span>{city.name}</span>
                              </Link>
                            </div>
                          </div>
                          <div className="favorites__places" style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '32px'
                          }}
                          >
                            <OffersList
                              offers={favoritesByCity}
                              isStyleFavorite
                            />
                          </div>
                        </li>
                      );
                    }
                  })
                }
              </ul>
            </section>
          </div>
        </main>
        <footer className="footer container">
          <Link to={AppPaths.Main} className="footer__logo-link">
            <img
              className="footer__logo"
              src="img/logo.svg"
              alt="6 cities logo"
              width="64"
              height="33"
            />
          </Link>
        </footer>
      </div>
      : <FavoritesEmpty />
  );
};

export default Favorites;
