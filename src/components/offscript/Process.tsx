import { ArrowUpRight } from "lucide-react";
import { SectionLabel } from "./shared";
export function Process() {
  return (
    <section id="process" className="process section">
      <SectionLabel number="04">HOW A PROJECT TAKES SHAPE</SectionLabel>
      <h2 className="reveal-heading">
        FIRST, WE TALK.
        <br />
        THEN, WE MAKE.
      </h2>
      <div className="process-grid">
        {[
          {
            name: "Discover",
            text: "We talk about what you need, who the site is for, and what’s not working today.",
          },
          {
            name: "Design",
            text: "We share layouts early, discuss the details, and agree on a direction before development.",
          },
          {
            name: "Build",
            text: "We turn the designs into a working site and check it across screen sizes.",
          },
          {
            name: "Launch",
            text: "We check the links, forms, and final content with you, then put the site live.",
          },
        ].map((s, i) => (
          <div className="process-step" key={s.name}>
            <div>
              <span>0{i + 1}</span>
              <ArrowUpRight />
            </div>
            <h3>{s.name}</h3>
            <p>{s.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
