const MINUTES_PER_LEVEL = 15;
const TOP_LEVEL = 4;

function level(minutes) {
  return Math.min(TOP_LEVEL, Math.round(minutes / MINUTES_PER_LEVEL));
}

function duration(minutes) {
  return minutes === 1 ? "1 minute" : `${minutes} minutes`;
}

export function PracticeLog({ days, today }) {
  return (
    <ul className="log">
      {days.map(({ date, minutes }) => (
        <li
          key={date}
          className="day"
          style={{ "--level": level(minutes) }}
          aria-current={date === today ? "date" : undefined}
        >
          {date}: {duration(minutes)}
        </li>
      ))}
    </ul>
  );
}
