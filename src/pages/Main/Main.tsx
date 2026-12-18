import OffersList from '../../components/offers-list/offers-list';
import { City } from '../../types/types';
import Map from '../../components/map/map';
import CitiesList from '../../components/cities-list/cities-list';
import { cities, filterVariants } from '../../const';
import { useDispatch, useSelector } from 'react-redux';
import { changeCity, filterOffers } from '../../store/offers-reducer/offers-reducer';
import { AppDispatch } from '../../store/store';
import { FilterVariants } from '../../components/filter-variants/filter-variants';
import { Spinner } from '../../components/spinner/spinner';
import Header from '../../components/header/header';
import {
  getCity,
  getActiveMarker,
  isLoadingOffers,
  selectOffersByCity,
} from '../../store/selectors/selectors';
import MainEmpty from '../main-empty/main-empty';


const MainPage = () => {

  const dispatch = useDispatch<AppDispatch>();

  const currentCity = useSelector(getCity);
  const currentOffers = useSelector(selectOffersByCity);
  const activeMarker = useSelector(getActiveMarker);
  const isLoading = useSelector(isLoadingOffers);

  const handleChangeCity = (newCity: City | undefined) => {
    if (!newCity) {
      return;
    }

    dispatch(changeCity(newCity));
  };

  const handleFilterChange = (filterName: string) => {
    dispatch(filterOffers(filterName));
  };

  return (
    currentOffers.length !== 0 ?
      <div className="page page--gray page--main">
        <Header />
        <main className="page__main page__main--index">
          <h1 className="visually-hidden">Cities</h1>
          <div className="tabs">
            <section className="locations container">
              <CitiesList
                cities={cities}
                currentCity={currentCity}
                changeCurrentCity={handleChangeCity}
              />
            </section>
          </div>
          <div className="cities">
            <div className="cities__places-container container">
              <section className="cities__places places">
                <h2 className="visually-hidden">Places</h2>
                <b className="places__found">{currentOffers?.length} places to stay in {currentCity?.name}</b>
                <FilterVariants
                  variants={filterVariants}
                  filterBy={handleFilterChange}
                />
                <div className="cities__places-list places__list tabs__content">
                  {
                    isLoading ? <Spinner />
                      : <OffersList offers={currentOffers} />
                  }
                </div>
              </section>
              <div className="cities__right-section">
                <section
                  className="cities__map map"
                  style={{ maxWidth: '512px', maxHeight: '800px', backgroundImage: 'none', overflow: 'hidden' }}
                >
                  {
                    currentCity && currentOffers && <Map offers={currentOffers} city={currentCity} activeMarker={activeMarker} />
                  }
                </section>
              </div>
            </div>
          </div>
        </main>
      </div>
      : <MainEmpty />
  );
};

export default MainPage;
