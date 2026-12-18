import { Offer } from '../../types/types';
import { Link } from 'react-router-dom';
import { setActiveMarker } from '../../store/offers-reducer/offers-reducer';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '../../store/store';
import { getActiveMarker, getAuthorizationStatus } from '../../store/selectors/selectors';
import { AuthorizationStatus } from '../../const';
import FavoriteButton from '../favorite-button/favorite-button';

type OfferCardProps = {
  offer: Offer;
  isStyleFavorite?: boolean;
  onFavoriteChange?: (id: string, isFavorite: boolean) => void;
}

const OfferCard = ({ offer, isStyleFavorite = false, onFavoriteChange }: OfferCardProps) => {

  const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  const dispatch = useDispatch<AppDispatch>();
  const activeMarker = useSelector(getActiveMarker);
  const isAutorized = useSelector(getAuthorizationStatus) === AuthorizationStatus.Auth;

  const handleCardHover = () => {
    dispatch(setActiveMarker(offer.location));
  };

  const handleCardLeave = () => {
    const offerLat = offer.location.latitude;
    const offerLon = offer.location.longitude;

    if (activeMarker && offerLat === activeMarker.latitude && offerLon === activeMarker.longitude) {
      dispatch(setActiveMarker(undefined));
    }
  };

  return (
    <Link to={`/offer/${offer.id}`}>
      <article
        className={` ${isStyleFavorite ? 'favorites__card' : 'cities__card'} place-card`}
        onMouseEnter={handleCardHover}
        onMouseLeave={handleCardLeave}
      >

        {offer.isPremium && (
          <div className="place-card__mark">
            <span>Premium</span>
          </div>
        )}

        <div className={`${isStyleFavorite ? 'favorites__image-wrapper' : 'cities__image-wrapper'} place-card__image-wrapper`}>
          <img className="place-card__image" src={offer.previewImage} width={`${isStyleFavorite ? 150 : 260}`} height="200" alt="Place image" />
        </div>
        <div className="place-card__info">
          <div className="place-card__price-wrapper">
            <div className="place-card__price">
              <b className="place-card__price-value">&euro;{offer.price}</b>
              <span className="place-card__price-text">&#47;&nbsp;night</span>
            </div>
            <FavoriteButton
              offer={offer}
              elementName={'place-card'}
              isBig={false}
              isAutorized={isAutorized}
              onFavoriteChange={onFavoriteChange}
            />
          </div>
          <div className="place-card__rating rating">
            <div className="place-card__stars rating__stars">
              <span style={{ width: `${Math.round(offer.rating) * 20}%` }}></span>
              <span className="visually-hidden">Rating</span>
            </div>
          </div>
          <h2 className="place-card__name">

            {offer.title}

          </h2>
          <p className="place-card__type">{capitalize(offer.type)}</p>
        </div>
      </article>
    </Link>
  );
};

export default OfferCard;
