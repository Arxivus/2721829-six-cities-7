import { City } from '../../types/types';

type CitiesListProps = {
    cities: City[];
    currentCity?: City;
    changeCurrentCity: (city: City) => void;
}

const CitiesList = ({ cities, currentCity, changeCurrentCity }: CitiesListProps) => (
  <ul className="locations__list tabs__list">
    {cities.map((city) => (
      <li className="locations__item" key={city.name}>
        <span
          className={`locations__item-link tabs__item ${currentCity?.name === city.name ? 'tabs__item--active' : ''}`}
          onClick={() => changeCurrentCity(city)}
        >
          <span>{city.name}</span>
        </span>
      </li>
    ))}
  </ul>
);

export default CitiesList;
