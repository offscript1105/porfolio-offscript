import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { finishIntro } from "./intro";

function startAtTop() {
  const entry = performance.getEntriesByType("navigation")[0];
  const reloaded = entry instanceof PerformanceNavigationTiming && entry.type === "reload";
  // A shared link such as /#work keeps its place; every other visit opens on the first section.
  if (!location.hash || reloaded) window.scrollTo({ top: 0, behavior: "instant" });
}

// Server-rendered with the page, so it is the very first thing painted.
export function Loader() {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  useGSAP(
    (_context, contextSafe) => {
      if (!ref.current) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        finishIntro();
        return;
      }
      history.scrollRestoration = "manual";
      startAtTop();
      const count = { value: 0 };
      const show = () => {
        if (progress.current) progress.current.textContent = `${Math.round(count.value)}%`;
      };
      const lift = contextSafe?.(() => {
        gsap
          .timeline()
          .to(count, { value: 100, duration: 0.3, ease: "power1.out", onUpdate: show })
          .call(startAtTop)
          .call(finishIntro, [], "+=0.1")
          .to(ref.current, { yPercent: -100, duration: 0.75, ease: "power3.inOut" }, "<")
          .set(ref.current, { display: "none" });
      });
      // Finish only once the lettering has loaded, but never hold a slow connection for long.
      const fonts = Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1800)),
      ]);
      let active = true;
      gsap.to(count, {
        value: 88,
        duration: 0.75,
        ease: "power2.out",
        onUpdate: show,
        onComplete: () => {
          void fonts.then(() => {
            if (active) lift?.();
          });
        },
      });
      return () => {
        active = false;
      };
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className="load-curtain" data-testid="intro" aria-hidden="true">
      <span>
        OFFSCRIPT<sup>®</sup>
      </span>
      <div>
        <span>GETTING READY</span>
        <span ref={progress}>0%</span>
      </div>
    </div>
  );
}
