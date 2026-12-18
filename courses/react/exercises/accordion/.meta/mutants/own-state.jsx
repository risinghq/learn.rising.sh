import { useState } from "react";

function Panel({ title, initiallyOpen, children }) {
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <section>
      <h3>
        <button aria-expanded={open} onClick={() => setOpen(!open)}>
          {title}
        </button>
      </h3>
      {open && <p>{children}</p>}
    </section>
  );
}

export function Accordion({ sections }) {
  return (
    <div>
      {sections.map((section, i) => (
        <Panel
          key={section.title}
          title={section.title}
          initiallyOpen={i === 0}
        >
          {section.body}
        </Panel>
      ))}
    </div>
  );
}
