import StarRating from "./StarRating";
import "./Review.scss";

export default function ReviewDishList({ dishes = [], onRate }) {
  return (
    <div className="dish-list-container">
      {dishes.map((d) => (
        <div key={d.id} className="dish-item">
          <span className="dish-name">{d.name}</span>
          <StarRating
            value={d.star}
            onChange={(v) => onRate(d.id, v)}
          />
        </div>
      ))}
    </div>
  );
}
