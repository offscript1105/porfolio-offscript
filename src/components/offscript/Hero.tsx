import { ArrowDown } from "lucide-react";
import { Pill } from "./shared";
import { Logo } from "./Logo";
export function Hero() {
  return (
    <section id="top" className="hero">
      <div className="hero-eyebrow">
        <span>
          <i className="orange-dot" /> INDEPENDENT CREATIVE & DEVELOPMENT STUDIO
        </span>
        <span>INDIA ↗ WORLDWIDE</span>
      </div>
      <div className="hero-main">
        <div className="hero-heading">
          <h1>
            <span className="hero-line">WE BUILD</span>
            <span className="hero-line outlined">OFFSCRIPT</span>
            <span className="hero-line">
              WEBSITES<span className="orange-period">.</span>
            </span>
          </h1>
          <span className="hero-side-note">
            DESIGNED HERE.
            <br />
            BUILT HERE.
          </span>
        </div>
        <div className="hero-description">
          <Logo className="small-cross" />
          <div>
            <p>
              We’re Gokul and Nagasurya. We design and develop websites together, from the first
              sketch to the day you go live.
            </p>
            <div className="hero-actions">
              <Pill href="#work">See Our Work</Pill>
              <a href="#team" className="text-link">
                Meet the Team <ArrowUpRightIcon />
              </a>
            </div>
          </div>
        </div>
      </div>
      <div className="hero-bottom">
        <a href="#work" className="scroll-cue">
          <ArrowDown size={20} />
          <span>SCROLL TO EXPLORE</span>
        </a>
        <span className="availability">
          <i />
          Available for freelance
        </span>
        <div className="hero-stats">
          <div>
            <strong>
              20<span>+</span>
            </strong>
            <span>PROJECTS</span>
          </div>
          <div>
            <strong>02</strong>
            <span>DEVELOPERS</span>
          </div>
          <div>
            <strong>
              100<span>%</span>
            </strong>
            <span>CUSTOM CODE</span>
          </div>
        </div>
      </div>
      <div className="hero-index">EST. 2025 — TWO PEOPLE. ONE STUDIO.</div>
    </section>
  );
}
function ArrowUpRightIcon() {
  return <span aria-hidden="true">↗</span>;
}
