/**
 * Organic ink-to-paper boundary drawn at the top of a section.
 * `color` should match the section above so it bleeds into the new one.
 */
export default function SectionEdge({
  color = "var(--ink)",
  className = "",
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg
      className={`section-edge ${className}`}
      viewBox="0 0 1440 90"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0,0 L1440,0 L1440,24 C1340,54 1226,20 1112,34 C986,50 918,78 802,60 C678,40 610,12 494,22 C372,33 296,68 176,56 C98,48 44,26 0,36 Z"
        fill={color}
      />
      <circle cx="1176" cy="62" r="4" fill={color} opacity="0.9" />
      <circle cx="1206" cy="74" r="2" fill={color} opacity="0.7" />
      <circle cx="268" cy="72" r="3" fill={color} opacity="0.75" />
      <circle cx="238" cy="82" r="1.6" fill={color} opacity="0.6" />
    </svg>
  );
}
