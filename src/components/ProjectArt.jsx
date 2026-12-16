// Small looping illustrations for the project cards, one per project.
// They hold still until the card is hovered or focused (or scrolled into
// view on touch screens), so the page isn't moving while you read.
const svg = (children) => (
  <svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    {children}
  </svg>
);

const s = (n) => `${n.toFixed(2)}s`;

const arts = {
  // T-Vendor: match scores rise and settle, the best matches glow
  match: () =>
    svg(
      Array.from({ length: 24 }, (_, i) => {
        const h = 20 + ((i * 37) % 70);
        return <rect key={i} className={`a-bar ${i > 15 ? 'art-on' : 'art-off'}`} style={{ animationDelay: s(i * 0.13) }} x={12 + i * 16} y={130 - h} width="10" height={h} rx="2" />;
      }),
    ),
  // T-Portal: tasks flow through the workflow stages
  flow: () =>
    svg(
      <>
        {[30, 130, 230, 330].map((x, i) => (
          <g key={x}>
            <rect className={`a-stage ${i === 3 ? 'art-stroke-on' : 'art-stroke'}`} style={{ animationDelay: `${i}s` }} x={x} y="58" width="64" height="34" rx="6" fill="none" strokeWidth="2" />
            {i < 3 && <path className="a-flow art-stroke-on" d={`M${x + 66} 75h32`} strokeWidth="2" strokeDasharray="4 4" />}
          </g>
        ))}
        {[0, 1.33, 2.66].map((d) => (
          <circle key={d} className="a-dot art-bright" style={{ animationDelay: `${d}s` }} cx="62" cy="75" r="5" />
        ))}
      </>,
    ),
  // Laptoptory: laptops checked out and returned, live
  grid: () =>
    svg(
      Array.from({ length: 60 }, (_, k) => {
        const r = Math.floor(k / 12), c = k % 12, ok = (r * 7 + c * 3) % 9;
        return (
          <rect key={k} className={`a-cell ${ok ? 'art-on' : 'art-off-2'}`} style={{ animationDelay: s(((r * 12 + c) * 0.97) % 10), '--o': ok ? (0.35 + ok / 14).toFixed(2) : 1 }} x={14 + c * 32} y={16 + r * 24} width="26" height="18" rx="3" />
        );
      }),
    ),
  // Git Content App: search results light up across the grid
  tiles: () =>
    svg(
      Array.from({ length: 18 }, (_, k) => {
        const r = Math.floor(k / 6), c = k % 6;
        return <rect key={k} className="a-tile art-off" style={{ animationDelay: s((r * 6 + c) * 0.28 + ((c * 5 + r * 3) % 4) * 0.65) }} x={16 + c * 64} y={12 + r * 44} width="56" height="36" rx="5" />;
      }),
    ),
};

export default function ProjectArt({ kind }) {
  return <div className="art">{arts[kind]()}</div>;
}
