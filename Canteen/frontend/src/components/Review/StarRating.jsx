import { useState } from "react";
import "./Review.scss";

export default function StarRating({ value = 0, onChange }) {
  const [hover, setHover] = useState(0);

  return (
    <div className="star-rating">
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={`star ${i <= (hover || value) ? "filled" : ""}`}
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange?.(i)}
        >
          {i <= (hover || value) ? "★" : "☆"}
        </span>
      ))}
    </div>
  );
}
