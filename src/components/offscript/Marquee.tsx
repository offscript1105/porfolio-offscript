import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Pause, Play } from "lucide-react";
import { Logo } from "./Logo";
export function Marquee() {
  const ref = useRef<HTMLDivElement>(null);
  const tween = useRef<gsap.core.Tween | null>(null);
  const [paused, setPaused] = useState(false);
  useGSAP(
    () => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      tween.current = gsap.to(".marquee-track", {
        xPercent: -50,
        duration: 35,
        ease: "none",
        repeat: -1,
      });
    },
    { scope: ref },
  );
  function pause(value: boolean) {
    setPaused(value);
    if (value) tween.current?.pause();
    else tween.current?.resume();
  }
  return (
    <div
      className="marquee"
      ref={ref}
      onMouseEnter={() => tween.current?.pause()}
      onMouseLeave={() => {
        if (!paused) tween.current?.resume();
      }}
    >
      <div className="marquee-window">
        <div className="marquee-track">
          {[0, 1].map((n) => (
            <span key={n} aria-hidden={n === 1}>
              WEB DEVELOPMENT{" "}
              <b>
                <Logo />
              </b>{" "}
              UI/UX DESIGN{" "}
              <b>
                <Logo />
              </b>{" "}
              3D & ANIMATION{" "}
              <b>
                <Logo />
              </b>{" "}
              LANDING PAGES{" "}
              <b>
                <Logo />
              </b>{" "}
              E-COMMERCE{" "}
              <b>
                <Logo />
              </b>{" "}
            </span>
          ))}
        </div>
      </div>
      <button onClick={() => pause(!paused)} aria-label={paused ? "Play marquee" : "Pause marquee"}>
        {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
      </button>
    </div>
  );
}
