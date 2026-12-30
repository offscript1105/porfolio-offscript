import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Pill } from "./shared";
import { Logo } from "./Logo";
export function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="scroll-progress" />
      <header className="navbar">
        <a href="#top" className="wordmark" aria-label="Offscript home">
          <Logo />
          OFFSCRIPT<sup>®</sup>
        </a>
        <nav aria-label="Main navigation" className={open ? "nav-links is-open" : "nav-links"}>
          {["Work", "Studio", "Team", "Services"].map((x) => (
            <a key={x} href={`#${x.toLowerCase()}`} onClick={() => setOpen(false)}>
              {x}
            </a>
          ))}
        </nav>
        <div className="nav-cta">
          <Pill href="#contact">Start a Project</Pill>
        </div>
        <button
          className="menu-button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </header>
    </>
  );
}
