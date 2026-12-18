import { useState } from "react";

function Panel({ title, open, onToggle, children }) {
  return (
    <section>
      <h3>
        <button aria-expanded={open} onClick={onToggle}>
          {title}
        </button>
      </h3>
      {open && <p>{children}</p>}
    </section>
  );
}

export function Accordion({ sections }) {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <div>
      {sections.map((section, i) => (
        <Panel
          key={section.title}
          title={section.title}
          open={openIndex === i}
          onToggle={() => setOpenIndex(openIndex === i ? null : i)}
        >
          {section.body}
        </Panel>
      ))}
    </div>
  );
}
