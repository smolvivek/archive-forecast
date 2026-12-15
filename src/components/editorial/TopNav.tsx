const LINKS = [
  { href: "#forecasts", label: "Forecasts" },
  { href: "#explore", label: "Explore by vibe" },
  { href: "#who-we-are", label: "Who we are" },
];

/** Slim, sticky site nav. The filter bar sits directly beneath it (top-12). */
export default function TopNav() {
  return (
    <nav aria-label="Main" className="sticky top-0 z-50 h-12 border-b border-[var(--rule-hairline)] bg-paper/95 backdrop-blur-sm">
      <div className="flex h-full items-center justify-between px-[clamp(1rem,3vw,3rem)]">
        <a href="#top" className="font-display-tight text-2xl">Archive <span className="italic text-vermilion">{"//"}</span> Oracle</a>
        <ul className="flex items-center gap-x-5 text-[14px] font-medium">
          {LINKS.map((l, i) => (
            <li key={l.href} className={i === 1 ? "hidden sm:block" : ""}>
              <a href={l.href} className="py-2 hover:text-vermilion">{l.label}</a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
