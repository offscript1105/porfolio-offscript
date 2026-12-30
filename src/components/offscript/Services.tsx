import { useState } from "react";
import { Plus, Minus, ArrowUpRight } from "lucide-react";
import { SectionLabel } from "./shared";
const services = [
  {
    name: "Web Development",
    description:
      "Websites that load quickly, work on a phone, and give your visitors a clear next step.",
    items: [
      "Custom websites & landing pages",
      "E-commerce experiences",
      "Full-stack applications",
      "Performance & SEO foundations",
    ],
  },
  {
    name: "UI/UX Design",
    description:
      "We plan the pages and work through the details, so people can find what they need without guessing.",
    items: [
      "Research & user journeys",
      "Wireframes & prototypes",
      "Interface design",
      "Design systems",
    ],
  },
  {
    name: "3D & Motion Design",
    description:
      "Animation and 3D for the parts of your site that need more than a still image. Kept light, with room for the content.",
    items: [
      "Interactive 3D experiences",
      "GSAP scroll animations",
      "Creative web interactions",
      "Motion direction",
    ],
  },
  {
    name: "Brand Identity",
    description:
      "Type, colour, and a set of visual rules you can use consistently across your website.",
    items: [
      "Visual identity",
      "Typography & colour direction",
      "Digital brand guidelines",
      "Art direction",
    ],
  },
];
export function Services() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="services" className="services section">
      <SectionLabel number="02">HOW WE CAN HELP</SectionLabel>
      <div className="section-heading-row">
        <h2 className="reveal-heading">
          DESIGN IT.
          <br />
          BUILD IT.
        </h2>
        <p className="section-intro">
          A new website, a shop, or a better interface.
          <br />
          We’ll work out what your project actually needs.
        </p>
      </div>
      <div className="service-list">
        {services.map((s, i) => (
          <div className="service" key={s.name}>
            <button
              aria-expanded={open === i}
              aria-controls={`service-${i}`}
              onClick={() => setOpen(open === i ? null : i)}
            >
              <span className="service-no">0{i + 1}</span>
              <h3>{s.name}</h3>
              {open === i ? <Minus /> : <Plus />}
            </button>
            {open === i && (
              <div id={`service-${i}`} className="service-detail">
                <p>{s.description}</p>
                <ul>
                  {s.items.map((x) => (
                    <li key={x}>↗ {x}</li>
                  ))}
                </ul>
                <div>
                  <span className="small muted">PRICED FOR YOUR PROJECT</span>
                  <a href="#contact" className="text-link">
                    Let’s talk scope <ArrowUpRight size={16} />
                  </a>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
