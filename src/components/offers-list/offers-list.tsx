import { useState } from "react"
import { Offer } from "../../types/types"
import OfferCard from "../offer-card/offer-card"

type OffersListProps = {
    offers?: Offer[]
    isStyleFavorite?: boolean
}

const OffersList = ({ offers, isStyleFavorite }: OffersListProps) => {

    const [currentOffers, setCurrentOffers] = useState(offers)

    const handleFavoriteChange = (id: string, isFavorite: boolean) => {
        setCurrentOffers(prev =>
            prev?.map(o => o.id === id ? { ...o, isFavorite } : o) ?? prev
        )
    }

    return (
        <>
            {
                currentOffers ? (
                    currentOffers.map(offer => (
                        <OfferCard
                            key={offer.id}
                            offer={offer}
                            isStyleFavorite={isStyleFavorite}
                            onFavoriteChange={handleFavoriteChange}
                        />
                    ))
                ) : <div>Предложения не найдены</div>
            }
        </>
    )
}

export default OffersList