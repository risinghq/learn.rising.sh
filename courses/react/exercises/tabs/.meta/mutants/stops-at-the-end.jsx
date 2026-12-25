import { createContext, useContext, useId, useMemo, useState } from "react";

const TabsContext = createContext(null);

const STEPS = { ArrowRight: 1, ArrowLeft: -1 };

export function Tabs({ defaultValue, children }) {
  const [open, setOpen] = useState(defaultValue);
  const id = useId();
  const tabs = useMemo(() => ({ open, setOpen, id }), [open, id]);

  return <TabsContext value={tabs}>{children}</TabsContext>;
}

function openWithArrows(event) {
  const step = STEPS[event.key];
  if (!step) return;

  const tabs = [...event.currentTarget.querySelectorAll('[role="tab"]')];
  const index = tabs.indexOf(event.target);
  const next = tabs[Math.max(0, Math.min(index + step, tabs.length - 1))];

  next.focus();
  next.click();
}

export function TabList({ label, children }) {
  return (
    <div role="tablist" aria-label={label} onKeyDown={openWithArrows}>
      {children}
    </div>
  );
}

export function Tab({ value, children }) {
  const { open, setOpen, id } = useContext(TabsContext);
  const selected = value === open;

  return (
    <button
      type="button"
      role="tab"
      id={`${id}-${value}`}
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      onClick={() => setOpen(value)}
    >
      {children}
    </button>
  );
}

export function TabPanel({ value, children }) {
  const { open, id } = useContext(TabsContext);
  if (value !== open) return null;

  return (
    <div role="tabpanel" aria-labelledby={`${id}-${value}`}>
      {children}
    </div>
  );
}
