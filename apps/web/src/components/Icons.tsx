const stroke = {
  fill: "none",
  stroke: "currentColor",
  "stroke-width": "1.8",
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
  "aria-hidden": "true",
} as const;

export const FLAME =
  "M12 22A7 7 0 0 1 5 15A8 8 0 0 1 8 8A6 6 0 0 0 10 1A15 15 0 0 1 19 15A7 7 0 0 1 12 22ZM9 16a3 3 0 1 0 6 0a3 3 0 1 0-6 0Z";

export function PlayIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 4.5v15l12-7.5Z" fill="currentColor" />
    </svg>
  );
}

/** The rising.sh flame, shared with every rising.sh product. */
export function BrandMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={FLAME} fill="currentColor" fill-rule="evenodd" />
    </svg>
  );
}

export function MoonIcon() {
  return (
    <svg class="moon" width="20" height="20" viewBox="0 0 24 24" {...stroke}>
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
    </svg>
  );
}

export function SunIcon() {
  return (
    <svg class="sun" width="20" height="20" viewBox="0 0 24 24" {...stroke}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

export function ArrowIcon(props: { back?: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      {...stroke}
      stroke-width="2"
    >
      <path
        d={props.back ? "M19 12H5M11 6l-6 6 6 6" : "M5 12h14M13 6l6 6-6 6"}
      />
    </svg>
  );
}

export function ChevronIcon(props: { size?: number }) {
  return (
    <svg
      width={props.size ?? 16}
      height={props.size ?? 16}
      viewBox="0 0 24 24"
      {...stroke}
      stroke-width="2"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export function CheckIcon(props: { size?: number }) {
  return (
    <svg
      width={props.size ?? 10}
      height={props.size ?? 10}
      viewBox="0 0 24 24"
      {...stroke}
      stroke-width="3.5"
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

export function BookIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" {...stroke}>
      <path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4ZM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6Z" />
    </svg>
  );
}

export function BookmarkIcon(props: { size?: number; filled?: boolean }) {
  return (
    <svg
      width={props.size ?? 16}
      height={props.size ?? 16}
      viewBox="0 0 24 24"
      {...stroke}
      fill={props.filled ? "currentColor" : "none"}
    >
      <path d="M6 3h12v18l-6-4.5L6 21Z" />
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" {...stroke}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      {...stroke}
      stroke-width="2"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function AlertIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      {...stroke}
      stroke-width="2.4"
    >
      <path d="M12 6v8M12 18.5v.5" />
    </svg>
  );
}

export function NoteIcon(props: { size?: number }) {
  return (
    <svg
      width={props.size ?? 18}
      height={props.size ?? 18}
      viewBox="0 0 24 24"
      {...stroke}
    >
      <path d="M5 4h14v12l-5 5H5ZM14 21v-5h5M9 9h6M9 13h3" />
    </svg>
  );
}

export function HighlightIcon(props: { size?: number }) {
  return (
    <svg
      width={props.size ?? 18}
      height={props.size ?? 18}
      viewBox="0 0 24 24"
      {...stroke}
    >
      <path d="m9 15 7.5-7.5 3 3L12 18ZM9 15l-1.5 4.5L12 18M4 21h6" />
    </svg>
  );
}

export function CopyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" {...stroke}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h8" />
    </svg>
  );
}
