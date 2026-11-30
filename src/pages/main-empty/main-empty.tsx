import CitiesList from "../../components/cities-list/cities-list"
import Header from "../../components/header/header"
import { cities } from "../../const"
import { useSelector } from "react-redux/es/hooks/useSelector"
import { getCity, } from "../../store/selectors"
import { City } from "../../types/types"
import { useDispatch } from "react-redux"
import { AppDispatch } from "../../store"
import { changeCity } from "../../store/offers-process/offers-reducer"

const MainEmpty = () => {

    const dispatch = useDispatch<AppDispatch>()
    const currentCity = useSelector(getCity)

    const handleChangeCity = (newCity: City | undefined) => {
        if (!newCity) return

        dispatch(changeCity(newCity))
    }

    return (
        <div className="page page--gray page--main">
            <Header />
            <main className="page__main page__main--index page__main--index-empty">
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
                    <div className="cities__places-container cities__places-container--empty container">
                        <section className="cities__no-places">
                            <div className="cities__status-wrapper tabs__content">
                                <b className="cities__status">No places to stay available</b>
                                <p className="cities__status-description">We could not find any property available at the moment in {currentCity?.name}</p>
                            </div>
                        </section>
                        <div className="cities__right-section"></div>
                    </div>
                </div>
            </main>
        </div>
    )
}

export default MainEmpty