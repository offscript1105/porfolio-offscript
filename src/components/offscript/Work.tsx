import { useState } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { ArrowUpRight, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { SectionLabel } from "./shared";
import fitness from "@/assets/fitness.jpg.asset.json";
import coffee from "@/assets/coffee.jpg.asset.json";
import finance from "@/assets/finance.jpg.asset.json";
import travel from "@/assets/travel.jpg.asset.json";
// Replace these concept project photographs and copy with completed client work.
const projects = [
  {
    name: "NovaFit",
    category: "Web",
    tags: ["WEB DEVELOPMENT", "FITNESS"],
    image: fitness.url,
    description:
      "A fitness landing-page concept that puts the workouts first and makes the sign-up easy to find.",
    year: "2026",
    theme: "fitness",
  },
  {
    name: "Brewhaus",
    category: "Web",
    tags: ["E-COMMERCE", "BRAND EXPERIENCE"],
    image: coffee.url,
    description:
      "A coffee-shop concept with room for product details, brewing notes, and a straightforward path to checkout.",
    year: "2026",
    theme: "coffee",
  },
  {
    name: "Finlytic",
    category: "UI-UX",
    tags: ["UI/UX DESIGN", "SAAS"],
    image: finance.url,
    description:
      "A dashboard concept that brings balances, spending, and recent activity into one readable view.",
    year: "2026",
    theme: "finance",
  },
  {
    name: "Travelogue",
    category: "3D",
    tags: ["3D EXPERIENCE", "CREATIVE DEVELOPMENT"],
    image: travel.url,
    description:
      "A travel concept using 3D to explore a place before getting into the details of a trip.",
    year: "2026",
    theme: "travel",
  },
];
export function Work() {
  const search = useSearch({ from: "/" });
  const navigate = useNavigate({ from: "/" });
  const filter = search.filter ?? "All";
  const [selected, setSelected] = useState<(typeof projects)[number] | null>(null);
  return (
    <section id="work" className="work section">
      <SectionLabel number="01">IDEAS WE’VE BEEN EXPLORING</SectionLabel>
      <div className="section-heading-row">
        <h2 className="reveal-heading">
          SELECTED WORK<span className="heading-count">(04)</span>
        </h2>
        <span className="muted small">FOUR CONCEPTS. DIFFERENT DIRECTIONS.</span>
      </div>
      <div className="work-topline">
        <div className="filters" aria-label="Filter projects">
          {["All", "Web", "UI-UX", "3D"].map((x) => (
            <button
              aria-pressed={filter === x}
              className={filter === x ? "active" : ""}
              key={x}
              onClick={() =>
                navigate({
                  to: ".",
                  search: x === "All" ? {} : { filter: x },
                  hash: "work",
                  resetScroll: false,
                })
              }
            >
              {x}
              <span>{x === "All" ? "04" : x === "Web" ? "02" : "01"}</span>
            </button>
          ))}
        </div>
        <span className="small muted">SELECTED CONCEPTS / 2026</span>
      </div>
      <div className="project-list">
        {projects
          .filter((p) => filter === "All" || p.category === filter)
          .map((p) => (
            <article
              key={p.name}
              className={`project-row ${projects.indexOf(p) % 2 ? "reverse" : ""}`}
            >
              <button
                className={`project-image ${p.theme}`}
                data-cursor="VIEW"
                onClick={() => setSelected(p)}
                aria-label={`View ${p.name} case study`}
              >
                <img loading="lazy" src={p.image} alt={`${p.name} concept inspiration`} />
                <div className="project-art">
                  <span>
                    {p.theme === "fitness"
                      ? "MOVE BEYOND."
                      : p.theme === "coffee"
                        ? "brewhaus."
                        : p.theme === "finance"
                          ? "Less noise. More insight."
                          : "GO SOMEWHERE NEW."}
                  </span>
                  <small>
                    {p.theme === "fitness"
                      ? "FIND YOUR WORKOUT"
                      : p.theme === "coffee"
                        ? "SLOW MORNINGS. GREAT COFFEE."
                        : p.theme === "finance"
                          ? "YOUR FINANCES AT A GLANCE"
                          : "A DIFFERENT WAY TO EXPLORE"}
                  </small>
                </div>
                <span className="project-image-arrow">
                  <ArrowUpRight />
                </span>
              </button>
              <div className="project-copy">
                <div className="project-meta">
                  <span>0{projects.indexOf(p) + 1} /</span>
                  <span>{p.year}</span>
                </div>
                <h3>{p.name}</h3>
                <div className="tags">
                  {p.tags.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
                <p>{p.description}</p>
                <button className="case-link" onClick={() => setSelected(p)}>
                  View Case Study <ArrowUpRight size={17} />
                </button>
              </div>
            </article>
          ))}
      </div>
      <Dialog
        open={!!selected}
        onOpenChange={(o) => {
          if (!o) setSelected(null);
        }}
      >
        <DialogContent className="case-dialog">
          {selected && (
            <>
              <DialogTitle>{selected.name}</DialogTitle>
              <DialogDescription>Independent concept / {selected.year}</DialogDescription>
              <img src={selected.image} alt={selected.name} />
              <p>{selected.description}</p>
              <h4>THE DIRECTION</h4>
              <p>
                A self-initiated study in {selected.tags.join(" and ").toLowerCase()}. We used it to
                explore layout, navigation, and the way the pages fit together. This is a concept,
                not commissioned client work.
              </p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
