const STARS = [1, 2, 3, 4, 5];

export interface RatingProps {
  value: number;
  count?: number;
}

export function Rating({ value, count }: RatingProps) {
  return (
    <span className="rating">
      <span className="rating__stars" role="img" aria-label={`${value} out of 5`}>
        {STARS.map((star) => (
          <span key={star} className="rating__star" data-testid="star">
            ★
            <span className="rating__fill" style={{ width: `${fillPercent(value, star)}%` }}>
              ★
            </span>
          </span>
        ))}
      </span>
      {count !== undefined && <span className="rating__count">({count})</span>}
    </span>
  );
}

function fillPercent(value: number, star: number): number {
  return Math.round(Math.min(1, Math.max(0, value - star + 1)) * 100);
}
