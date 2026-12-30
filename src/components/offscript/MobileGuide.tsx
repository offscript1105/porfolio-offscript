import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// A small SVG companion keeps phones free of the desktop WebGL renderer.
export function MobileGuide() {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(max-width: 999px) and (prefers-reduced-motion: no-preference)", () => {
        if (!ref.current) return;
        gsap.fromTo(
          ref.current,
          { autoAlpha: 0, scale: 0.7 },
          {
            autoAlpha: 0.65,
            scale: 1,
            duration: 0.6,
            delay: 1.4,
          },
        );
        gsap.to(ref.current.querySelector("svg"), {
          y: -5,
          rotation: 5,
          duration: 2,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
        gsap
          .timeline({
            scrollTrigger: {
              trigger: document.body,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.6,
            },
          })
          .to(ref.current, { y: -55, rotation: -15, duration: 1 })
          .to(ref.current, { y: -15, rotation: 12, duration: 1 })
          .to(ref.current, { y: -80, rotation: -10, duration: 1 })
          .to(ref.current, { y: 0, rotation: 0, duration: 1 });
      });
      return () => media.revert();
    },
    { scope: ref },
  );
  return (
    <div
      ref={ref}
      className="mobile-paper-guide"
      data-testid="mobile-paper-guide"
      aria-hidden="true"
    >
      <svg viewBox="0 0 80 80" fill="none">
        <path d="M8 51 Q22 68 39 57" stroke="currentColor" strokeDasharray="2 5" opacity="0.5" />
        <path
          d="M12 29 70 12 49 57 36 38Z"
          fill="var(--background)"
          stroke="currentColor"
          strokeLinejoin="round"
        />
        <path
          d="M12 29 36 38 70 12 29 45Z"
          fill="var(--muted)"
          stroke="currentColor"
          strokeLinejoin="round"
        />
        <path d="M29 45 36 38 35 52Z" fill="currentColor" />
      </svg>
    </div>
  );
}
