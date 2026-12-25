import { useId, useState } from "react";

const STARS = [1, 2, 3, 4, 5];

export function StarRating({ label, value, defaultValue = 0, onChange }) {
  const [own, setOwn] = useState(defaultValue);
  const name = useId();
  const rating = value === undefined ? own : value;

  function pick(stars) {
    if (value === undefined) setOwn(stars);
    onChange?.(stars);
  }

  return (
    <fieldset>
      <legend>{label}</legend>
      {STARS.map((stars) => (
        <label key={stars}>
          <input
            type="radio"
            name={name}
            checked={stars === rating}
            onChange={() => pick(stars)}
          />
          {stars === 1 ? "1 star" : `${stars} stars`}
        </label>
      ))}
    </fieldset>
  );
}
