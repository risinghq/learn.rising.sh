const LATE_AFTER = 20;

export function Order({ dish, minutes, className }) {
  const late = minutes >= LATE_AFTER;
  const base = "order " + (late ? "order-late" : "order-new");

  return (
    <li className={[base, className].filter(Boolean).join(" ")}>
      {dish}, {minutes} min
    </li>
  );
}
