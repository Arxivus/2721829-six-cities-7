import { useDispatch } from "react-redux";
import { AppDispatch } from "../../store/store";
import { addToFavorites } from "../../store/api-actions";
import { useNavigate } from "react-router-dom";
import { type Offer } from "../../types/types";
import { MouseEvent } from 'react';
import { AppPaths } from "../../app/app";

type FavoriteButtonProps = {
    elementName: string,
    offer: Offer,
    isAutorized: boolean,
    isBig: boolean,
    onFavoriteChange?: (id: string, isFavorite: boolean) => void
}

const FavoriteButton = ({ elementName, offer, isAutorized, isBig, onFavoriteChange }: FavoriteButtonProps) => {

    const dispatch = useDispatch<AppDispatch>()
    const navigate = useNavigate()

    const handleClickFavorite = (e: MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation()
        e.preventDefault()

        if (!isAutorized) navigate(AppPaths.Login)

        else {
            const [id, status] = [offer.id, offer.isFavorite ? 0 : 1]
            dispatch(addToFavorites({ id, status }))
            onFavoriteChange?.(offer.id, offer.isFavorite === false)
        }
    }

    return (
        <button
            className={` ${offer.isFavorite ? `${elementName}__bookmark-button--active` : ''} ${elementName}__bookmark-button button`}
            type="button"
            onClick={handleClickFavorite}
        >
            <svg className={`${elementName}__bookmark-icon`} width={isBig? "31": "18"} height={isBig? "33": "19"}>
                <use xlinkHref="#icon-bookmark" />
            </svg>
            <span className="visually-hidden">To bookmarks</span>
        </button>
    )
}

export default FavoriteButton