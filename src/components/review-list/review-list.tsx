import { ReviewItem, Review } from "../review/review"

type ReviewListProps = {
    reviews: Review[]
}

const ReviewList = ({ reviews }: ReviewListProps) => {
    const viewedReviews = reviews.sort((r1, r2) => r2.date.localeCompare(r1.date)).slice(0, 10)

    return (
        <ul className="reviews__list">
            {
                viewedReviews.map(review => (
                    <ReviewItem key={review.id} {...review} />
                ))
            }
        </ul>
    )
}

export default ReviewList