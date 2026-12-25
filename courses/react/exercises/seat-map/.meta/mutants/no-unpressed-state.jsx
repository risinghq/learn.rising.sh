import { useState } from "react";

function seatNames(rows, seatsPerRow) {
  return rows.flatMap((row) =>
    Array.from({ length: seatsPerRow }, (_, i) => `${row}${i + 1}`),
  );
}

export function SeatMap({ rows, seatsPerRow, taken }) {
  const [picked, setPicked] = useState([]);
  const seats = seatNames(rows, seatsPerRow);
  const yours = seats.filter((seat) => picked.includes(seat));

  function toggle(seat) {
    setPicked((old) =>
      old.includes(seat) ? old.filter((s) => s !== seat) : [...old, seat],
    );
  }

  return (
    <>
      <div role="group" aria-label="Seats" style={{ "--columns": seatsPerRow }}>
        {seats.map((seat) => (
          <button
            key={seat}
            className="seat"
            aria-pressed={picked.includes(seat) || undefined}
            disabled={taken.includes(seat)}
            onClick={() => toggle(seat)}
          >
            {seat}
          </button>
        ))}
      </div>
      <p>
        {yours.length > 0 ? `Your seats: ${yours.join(", ")}` : "No seats yet"}
      </p>
    </>
  );
}
