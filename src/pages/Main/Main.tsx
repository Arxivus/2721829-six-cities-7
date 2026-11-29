import OffersList from "../../components/offers-list/offers-list";
import { City, Offer } from "../../types/types";
import Map from "../../components/map/map";
import CitiesList from "../../components/cities-list/cities-list";
import { AuthorizationStatus, cities, filterVariants } from "../../const";
import { useDispatch } from "react-redux";
import { changeCity, filterOffers } from "../../store/action";
import { useSelector } from "react-redux/es/hooks/useSelector";
import { AppDispatch, RootState } from "../../store";
import { FilterVariants } from "../../components/filter-variants/filter-variants";
import { Spinner } from "../../components/spinner/spinner";
import Header from "../../components/header/header";

type MainPageProps = {
  offers: Offer[],
  offersCount: number;
}

const MainPage = ({ offers }: MainPageProps) => {

  const dispatch = useDispatch<AppDispatch>()

  const currentCity = useSelector((state: RootState) => state.city)
  const currentOffers = offers.filter(offer => offer.city.name === currentCity?.name)
  const activeMarker = useSelector((state: RootState) => state.activeMarker)
  const isLoading = useSelector((state: RootState) => state.isLoadingOffers)

  const handleChangeCity = (newCity: City | undefined) => {
    if (!newCity) return

    dispatch(changeCity(newCity))
  }

  const handleFilterChange = (filterName: string) => {
    dispatch(filterOffers(filterName))
  }

  return (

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
  )
}

export default MainPage;
