import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import { MobileGuide } from "./MobileGuide";
import { onIntroFinished } from "./intro";
gsap.registerPlugin(ScrollTrigger, useGSAP);
export function Motion() {
  const cursor = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useGSAP(() => {
    setReady(true);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const mobile = matchMedia("(max-width: 999px)").matches;
    let lenis: Lenis | null = null;
    let stopWaiting = () => {};
    const tick = (t: number) => lenis?.raf(t * 1000);
    if (!reduced) {
      // Preserve native touch scrolling; smooth only mouse/wheel navigation.
      if (finePointer) {
        lenis = new Lenis({ duration: 1.1, anchors: true });
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(tick);
      }
      gsap.ticker.lagSmoothing(0);
      // Held behind the curtain, then released as it lifts.
      const opening = gsap.timeline({ paused: true });
      opening.from(".hero-line", {
        y: mobile ? 28 : 70,
        opacity: 0,
        duration: mobile ? 0.7 : 1,
        stagger: 0.12,
        ease: "power3.out",
        delay: 0.3,
      });
      opening.from(
        ".hero-eyebrow,.hero-description,.hero-bottom",
        { opacity: 0, y: 15, duration: 0.7, stagger: 0.1 },
        0.55,
      );
      stopWaiting = onIntroFinished(() => opening.play());
      document.querySelectorAll(".reveal-heading").forEach((el) => {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const nodes: Text[] = [];
        while (walker.nextNode()) nodes.push(walker.currentNode as Text);
        nodes.forEach((node) => {
          if (!node.textContent?.trim()) return;
          const fragment = document.createDocumentFragment();
          node.textContent.split(/(\s+)/).forEach((word) => {
            if (!word.trim()) {
              fragment.append(document.createTextNode(word));
              return;
            }
            const clip = document.createElement("span");
            clip.className = "word-clip";
            const inner = document.createElement("span");
            inner.className = "reveal-word";
            inner.textContent = word;
            clip.append(inner);
            fragment.append(clip);
          });
          node.replaceWith(fragment);
        });
        gsap.from(el.querySelectorAll(".reveal-word"), {
          yPercent: 105,
          opacity: 0,
          stagger: 0.07,
          duration: 0.75,
          scrollTrigger: { trigger: el, start: "top 92%" },
        });
      });
      document.querySelectorAll(".project-image,.portrait").forEach((el) => {
        gsap.from(el, {
          clipPath: "inset(12% 0 12% 0)",
          duration: 1,
          scrollTrigger: { trigger: el, start: "top 88%" },
        });
      });
      document.querySelectorAll(".process-step").forEach((el, i) =>
        gsap.from(el, {
          y: 30,
          opacity: 0,
          duration: 0.7,
          delay: i * 0.1,
          scrollTrigger: { trigger: el, start: "top 90%" },
        }),
      );
    }
    gsap.to(".scroll-progress", {
      scaleX: 1,
      ease: "none",
      scrollTrigger: {
        trigger: document.body,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
      },
    });
    const move = (e: MouseEvent) => {
      if (!cursor.current || !ring.current) return;
      gsap.set(cursor.current, { x: e.clientX, y: e.clientY, opacity: 1 });
      gsap.set(ring.current, { opacity: 1 });
      gsap.to(ring.current, { x: e.clientX, y: e.clientY, duration: reduced ? 0 : 0.16 });
      const target = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor]");
      ring.current.textContent = target?.dataset["cursor"] ?? "";
      gsap.to(ring.current, {
        width: target ? 76 : 34,
        height: target ? 76 : 34,
        backgroundColor: target
          ? getComputedStyle(document.documentElement).getPropertyValue("--foreground").trim()
          : "transparent",
        borderColor: getComputedStyle(document.documentElement)
          .getPropertyValue("--foreground")
          .trim(),
        duration: 0.2,
      });
    };
    window.addEventListener("mousemove", move);
    const cleanups: (() => void)[] = [];
    if (!reduced) {
      if (!finePointer) {
        document.querySelectorAll(".portrait img").forEach((img) => {
          gsap.fromTo(
            img,
            { yPercent: -2, scale: 1.04 },
            {
              yPercent: 2,
              ease: "none",
              scrollTrigger: {
                trigger: img.parentElement,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        });
      }
      const enter = (event: MouseEvent) => {
        const image = (event.target as HTMLElement).closest(".project-image");
        if (image && !image.contains(event.relatedTarget as Node))
          gsap.to(image.querySelector("img"), { scale: 1.06, duration: 0.7, ease: "power2.out" });
        const button = (event.target as HTMLElement).closest(".pill");
        if (button) gsap.to(button.querySelector("svg"), { x: 3, y: -3, duration: 0.25 });
      };
      const leave = (event: MouseEvent) => {
        const image = (event.target as HTMLElement).closest(".project-image");
        if (image && !image.contains(event.relatedTarget as Node))
          gsap.to(image.querySelector("img"), { scale: 1, duration: 0.7 });
        const button = (event.target as HTMLElement).closest(".pill");
        if (button && !button.contains(event.relatedTarget as Node))
          gsap.to(button.querySelector("svg"), { x: 0, y: 0, duration: 0.25 });
      };
      if (finePointer) {
        document.addEventListener("mouseover", enter);
        document.addEventListener("mouseout", leave);
      }
      cleanups.push(() => {
        document.removeEventListener("mouseover", enter);
        document.removeEventListener("mouseout", leave);
      });
      document.querySelectorAll(".project-image img").forEach((img) =>
        gsap.fromTo(
          img,
          { yPercent: -3 },
          {
            yPercent: 3,
            ease: "none",
            scrollTrigger: {
              trigger: img.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        ),
      );
      gsap.to(".availability i", {
        opacity: 0.35,
        duration: 1.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }
    if (!reduced && finePointer)
      document.querySelectorAll<HTMLElement>(".magnetic").forEach((el) => {
        const enter = (e: MouseEvent) => {
          const r = el.getBoundingClientRect();
          gsap.to(el, {
            x: (e.clientX - r.left - r.width / 2) * 0.12,
            y: (e.clientY - r.top - r.height / 2) * 0.2,
            duration: 0.3,
          });
        };
        const leave = () => gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1,.4)" });
        el.addEventListener("mousemove", enter);
        el.addEventListener("mouseleave", leave);
        cleanups.push(() => {
          el.removeEventListener("mousemove", enter);
          el.removeEventListener("mouseleave", leave);
        });
      });
    // Opening a service or filtering work changes the page length; re-measure scroll positions.
    const remeasure = gsap.delayedCall(0.2, () => ScrollTrigger.refresh()).pause();
    const pageSize = new ResizeObserver(() => remeasure.restart(true));
    pageSize.observe(document.body);
    return () => {
      stopWaiting();
      pageSize.disconnect();
      remeasure.kill();
      window.removeEventListener("mousemove", move);
      cleanups.forEach((f) => f());
      gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  });
  return (
    <>
      <div data-testid="client-ready" hidden={!ready} />
      <MobileGuide />
      <div ref={cursor} className="cursor-dot" />
      <div ref={ring} className="cursor-ring" />
    </>
  );
}
