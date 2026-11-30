import { Offer } from "../../types/types";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux/es/hooks/useSelector";
import { setActiveMarker } from "../../store/offers-process/offers-reducer";
import { useDispatch } from "react-redux";
import { AppDispatch } from "../../store";
import { addToFavorites } from "../../store/api-actions";
import { MouseEvent } from 'react';
import { getActiveMarker, getAuthorizationStatus } from "../../store/selectors";
import { AuthorizationStatus } from "../../const";
import { AppPaths } from "../../App";

type OfferCardProps = {
  offer: Offer
  isStyleFavorite?: boolean
}

const OfferCard = ({ offer, isStyleFavorite = false }: OfferCardProps) => {

  const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
  const navigate = useNavigate()

  const dispatch = useDispatch<AppDispatch>()
  const activeMarker = useSelector(getActiveMarker)
  const isAutorized = useSelector(getAuthorizationStatus) == AuthorizationStatus.Auth

  const handleCardHover = () => {
    dispatch(setActiveMarker(offer.location))
  }

  const handleCardLeave = () => {
    const offerLat = offer.location.latitude
    const offerLon = offer.location.longitude

    if (activeMarker && offerLat == activeMarker.latitude && offerLon == activeMarker.longitude) {
      dispatch(setActiveMarker(undefined))
    }
  }

  const handleClickFavorite = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    e.preventDefault()

    if (!isAutorized) navigate(AppPaths.Login)

    else {
      const [id, status] = [offer.id, offer.isFavorite ? 0 : 1]
      dispatch(addToFavorites({ id, status }))
    }
  }

  return (
    <Link to={`/offer/${offer.id}`}>
      <article
        className={` ${isStyleFavorite ? 'favorites__card' : 'cities__card'} place-card`}
        onMouseEnter={handleCardHover}
        onMouseLeave={handleCardLeave}
      >

        {offer.isPremium ?
          <div className="place-card__mark">
            <span>Premium</span>
          </div>
          : <></>}

        <div className={`${isStyleFavorite ? 'favorites__image-wrapper' : 'cities__image-wrapper'} place-card__image-wrapper`}>
          <img className="place-card__image" src={offer.previewImage} width={`${isStyleFavorite ? 150 : 260}`} height="200" alt="Place image" />
        </div>
        <div className="place-card__info">
          <div className="place-card__price-wrapper">
            <div className="place-card__price">
              <b className="place-card__price-value">&euro;{offer.price}</b>
              <span className="place-card__price-text">&#47;&nbsp;night</span>
            </div>
            <button
              className={` ${offer.isFavorite ? 'place-card__bookmark-button--active' : ''} place-card__bookmark-button button`}
              type="button"
              onClick={handleClickFavorite}
            >
              <svg className="place-card__bookmark-icon" width="18" height="19">
                <use xlinkHref="#icon-bookmark"></use>
              </svg>
              <span className="visually-hidden">To bookmarks</span>
            </button>
          </div>
          <div className="place-card__rating rating">
            <div className="place-card__stars rating__stars">
              <span style={{ width: `${offer.rating * 20}%` }}></span>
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
  )
}

export default OfferCard
