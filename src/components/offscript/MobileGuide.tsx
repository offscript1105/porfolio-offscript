import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { onIntroFinished } from "./intro";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// A small SVG companion keeps phones free of the desktop WebGL renderer.
export function MobileGuide() {
  const ref = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(max-width: 999px) and (prefers-reduced-motion: no-preference)", (context) => {
        const slot = document.querySelector("[data-letter-slot]");
        if (!ref.current || !plane.current || !slot) return;
        gsap.set(ref.current, { autoAlpha: 0, scale: 0.7 });
        const stopWaiting = onIntroFinished(() =>
          context.add(() =>
            gsap.to(ref.current, { autoAlpha: 1, scale: 1, duration: 0.6, delay: 0.5 }),
          ),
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
              endTrigger: slot,
              end: "clamp(top 100%)",
              scrub: 0.6,
            },
          })
          .to(ref.current, { y: -55, rotation: -15, duration: 1 })
          .to(ref.current, { y: -15, rotation: 12, duration: 1 })
          .to(ref.current, { y: -80, rotation: -10, duration: 1 })
          .to(ref.current, { y: 0, rotation: 0, duration: 1 });

        // The plane flies to the middle of the page, then opens there as a folded letter.
        const folds = slot.querySelector(".letter-folds");
        const letter = slot.querySelector("[data-letter]");
        if (folds && letter)
          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: slot,
                start: "clamp(top 88%)",
                end: "clamp(top 34%)",
                scrub: 0.5,
                invalidateOnRefresh: true,
              },
            })
            .set(letter, { opacity: 0 }, 0)
            // Dark folds would vanish on the dark enquiry section.
            .to(plane.current, { color: "#a8c9b2", duration: 0.12 }, 0)
            .to(
              plane.current,
              {
                x: () => -(innerWidth / 2 - 33),
                y: () => -innerHeight * 0.18,
                rotation: -35,
                scale: 1.9,
                duration: 0.34,
                ease: "sine.inOut",
              },
              0,
            )
            .to(plane.current, { autoAlpha: 0, scale: 2.4, duration: 0.08 }, 0.32)
            .fromTo(folds, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.06 }, 0.3)
            .fromTo(folds, { scale: 0.35 }, { scale: 1, duration: 0.28, ease: "power1.out" }, 0.3)
            .fromTo(".fold-top", { rotationX: -178 }, { rotationX: 0, duration: 0.2 }, 0.46)
            .fromTo(".fold-bottom", { rotationX: 178 }, { rotationX: 0, duration: 0.2 }, 0.62)
            .to(letter, { opacity: 1, duration: 0.02 }, 0.84)
            .to(folds, { autoAlpha: 0, duration: 0.14 }, 0.86);

        const post = () =>
          context.add(() =>
            gsap.fromTo(
              plane.current,
              { autoAlpha: 1, scale: 1.9, rotation: -10 },
              {
                x: 60,
                y: -innerHeight,
                autoAlpha: 0,
                duration: 1.2,
                ease: "power2.in",
              },
            ),
          );
        window.addEventListener("offscript-enquiry-sent", post);
        return () => {
          stopWaiting();
          window.removeEventListener("offscript-enquiry-sent", post);
        };
      });
      return () => media.revert();
    },
    // Unscoped on purpose: the letter it opens lives in the enquiry section.
  );
  return (
    <div
      ref={ref}
      className="mobile-paper-guide"
      data-testid="mobile-paper-guide"
      aria-hidden="true"
    >
      <div ref={plane}>
        <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeLinejoin="round">
          <path d="M72 8 6 38 26 47Z" fill="var(--background)" />
          <path d="M72 8 26 47 31 68 38 52Z" fill="currentColor" />
          <path d="M72 8 38 52 58 66Z" fill="var(--background)" />
          <path d="M72 8 38 52 46 58Z" fill="currentColor" />
          <path d="M72 8 14 41 26 47Z" fill="currentColor" />
        </svg>
      </div>
    </div>
  );
}
