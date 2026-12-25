export function Tabs({ defaultValue, children }) {
  return children;
}

export function TabList({ label, children }) {
  return <div>{children}</div>;
}

export function Tab({ value, children }) {
  return <button type="button">{children}</button>;
}

export function TabPanel({ value, children }) {
  return <div>{children}</div>;
}
