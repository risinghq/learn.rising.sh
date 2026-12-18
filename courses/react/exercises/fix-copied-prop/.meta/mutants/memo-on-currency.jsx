import { useMemo, useState } from "react";

const RATES = { USD: 1, EUR: 0.92, PEN: 3.75 };

function Price({ usd, currency }) {
  const text = useMemo(
    () => `${(usd * RATES[currency]).toFixed(2)} ${currency}`,
    [currency],
  );
  return <span>{text}</span>;
}

export function Menu({ items }) {
  const [currency, setCurrency] = useState("USD");

  return (
    <section>
      <label>
        Currency
        <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
          {Object.keys(RATES).map((code) => (
            <option key={code}>{code}</option>
          ))}
        </select>
      </label>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            {item.name}: <Price usd={item.usd} currency={currency} />
          </li>
        ))}
      </ul>
    </section>
  );
}
