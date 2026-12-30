import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
const lines = [
  "A website should help someone understand what you do, not make them work it out.",
  "Two people means fewer handoffs. The people you speak to are the people making your site.",
  "We like the details you notice. We care just as much about the ones you don’t.",
];
export function Philosophy() {
  const [index, setIndex] = useState(0);
  return (
    <section className="philosophy">
      <span className="small">THE OFFSCRIPT WAY</span>
      <span className="quote-mark">“</span>
      <blockquote aria-live="polite">{lines[index]}</blockquote>
      <div className="philosophy-bottom">
        <span>NOTES FROM THE STUDIO</span>
        <div>
          <button aria-label="Previous studio tagline" onClick={() => setIndex((index + 2) % 3)}>
            <ArrowLeft size={18} />
          </button>
          <span>0{index + 1} / 03</span>
          <button aria-label="Next studio tagline" onClick={() => setIndex((index + 1) % 3)}>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
