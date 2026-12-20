import { Star, StarHalf } from "lucide-react";

export function Rating({
  value = 0,
  count,
  size = 14,
}: {
  value?: number;
  count?: number;
  size?: number;
}) {
  const rounded = Math.round((value ?? 0) * 2) / 2;
  return (
    <span className="flex items-center gap-1.5" title={`${value ?? 0} out of 5`}>
      <span className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) =>
          rounded >= star ? (
            <Star key={star} size={size} className="fill-warning text-warning" />
          ) : rounded >= star - 0.5 ? (
            <StarHalf key={star} size={size} className="fill-warning text-warning" />
          ) : (
            <Star key={star} size={size} className="text-line" />
          )
        )}
      </span>
      <span className="text-xs font-medium text-mute">
        {Number(value ?? 0).toFixed(1)}
        {count !== undefined && <span className="text-faint"> ({count})</span>}
      </span>
    </span>
  );
}
