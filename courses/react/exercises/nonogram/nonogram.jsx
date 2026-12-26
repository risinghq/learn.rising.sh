export function Nonogram({ picture }) {
  return (
    <div className="nonogram" style={{ "--columns": picture[0].length }}>
      <ul aria-label="Column clues"></ul>
      <ul aria-label="Row clues"></ul>
      <div role="group" aria-label="Squares"></div>
    </div>
  );
}
