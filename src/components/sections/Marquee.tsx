import { marqueeWords, skillGroups } from "@/data/content";
import Petal from "@/components/ui/Petal";

const techLine = skillGroups.flatMap((g) => g.items);

export default function Marquee() {
  return (
    <section
      className="marquee-band"
      data-nav-theme="dark"
      aria-hidden="true"
    >
      <div className="marquee-row">
        {[0, 1].map((chunk) => (
          <div className="marquee-chunk" key={chunk}>
            {marqueeWords.map((word, i) => (
              <span className="marquee-word" key={`${chunk}-${word}`}>
                {i % 2 === 1 ? <em>{word}</em> : word}
                <Petal className="text-sakura" />
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="marquee-tech">
        {[0, 1].map((chunk) => (
          <span key={chunk}>
            {techLine.join("  ✦  ")}  ✦  {techLine.join("  ✦  ")}  ✦{" "}
          </span>
        ))}
      </div>
    </section>
  );
}
