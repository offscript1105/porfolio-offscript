import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
export function Loader() {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  useGSAP(
    () => {
      if (!ref.current) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(ref.current, { display: "none" });
        return;
      }
      const count = { value: 0 };
      gsap
        .timeline()
        .to(count, {
          value: 100,
          duration: 0.8,
          ease: "power2.out",
          onUpdate: () => {
            if (progress.current) progress.current.textContent = `${Math.round(count.value)}%`;
          },
        })
        .to(ref.current, { yPercent: -100, duration: 0.65, ease: "power3.inOut" })
        .set(ref.current, { display: "none" });
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className="load-curtain" aria-hidden="true">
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
