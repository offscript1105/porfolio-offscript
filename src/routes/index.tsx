import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { Navbar } from "@/components/offscript/Navbar";
import { Hero } from "@/components/offscript/Hero";
import { Marquee } from "@/components/offscript/Marquee";
import { Work } from "@/components/offscript/Work";
import { Services } from "@/components/offscript/Services";
import { Team } from "@/components/offscript/Team";
import { Process } from "@/components/offscript/Process";
import { Philosophy } from "@/components/offscript/Philosophy";
import { Contact } from "@/components/offscript/Contact";
import { Footer } from "@/components/offscript/Footer";
import { Loader } from "@/components/offscript/Loader";
import { Motion } from "@/components/offscript/Motion";
import { useEffect, useState } from "react";
const Rocket3D = lazy(() => import("@/components/offscript/Rocket3D"));
export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { filter?: string } =>
    typeof search["filter"] === "string" ? { filter: search["filter"] } : {},
  head: () => ({
    meta: [
      { title: "Offscript — Independent Creative & Development Studio" },
      {
        name: "description",
        content:
          "Offscript is Gokul and Nagasurya’s design and development studio. We make websites, online shops, and interfaces together.",
      },
      { property: "og:title", content: "Offscript — Design & Development by Gokul and Nagasurya" },
      {
        property: "og:description",
        content: "An independent two-person design and development studio. India / Worldwide.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});
function Guide() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const media = matchMedia("(min-width: 1000px) and (prefers-reduced-motion: no-preference)");
    const canDraw = Boolean(document.createElement("canvas").getContext("webgl2"));
    const update = () => setEnabled(canDraw && media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return enabled ? (
    <Suspense fallback={null}>
      <Rocket3D />
    </Suspense>
  ) : null;
}
function Index() {
  return (
    <>
      <Loader />
      <a href="#work" className="skip-link">
        Skip to content
      </a>
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <Work />
        <Services />
        <Team />
        <Process />
        <Philosophy />
        <Contact />
      </main>
      <Footer />
      <ClientOnly fallback={null}>
        <Guide />
        <Motion />
      </ClientOnly>
    </>
  );
}
