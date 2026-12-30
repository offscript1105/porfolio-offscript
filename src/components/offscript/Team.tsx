import { Mail, Phone, Github, Linkedin, FileDown } from "lucide-react";
import gsap from "gsap";
import type { MouseEvent } from "react";
import { SectionLabel } from "./shared";
import { Logo } from "./Logo";
import gokul from "@/assets/gokul-portrait.png.asset.json";
import nagasurya from "@/assets/nagasurya-portrait.png.asset.json";
import gokulResume from "@/assets/gokul-resume.pdf.asset.json";
import nagaResume from "@/assets/nagasurya-resume.pdf.asset.json";
// Portraits are illustrations based on the founders' reference photographs.
const people = [
  {
    name: "Gokul Krishna",
    role: "CO-FOUNDER / FRONTEND DEVELOPER",
    image: gokul.url,
    resume: gokulResume.url,
    email: "2023115049@student.annauniv.edu",
    phone: "+91 90423 24312",
    tel: "919042324312",
    github: "GokulKrishna3055",
    linkedin: "gokul-krishna-n-40559428a",
    bio: "Gokul handles the development: turning designs into working pages, connecting the moving parts, and checking how they perform.",
    skills: ["React", "Full-stack", "Creative Development", "Python"],
  },
  {
    name: "Nagasurya",
    role: "CO-FOUNDER / UI/UX DESIGNER & DEVELOPER",
    image: nagasurya.url,
    resume: nagaResume.url,
    email: "nagasurya2211@gmail.com",
    phone: "+91 93618 45563",
    tel: "919361845563",
    github: "surya-2211",
    linkedin: "nagasurya-nagamanickam-6ab65a330",
    bio: "Nagasurya works across design and development, shaping the layout and user journey, then helping bring them into the finished site.",
    skills: ["UI/UX", "React", "Express", "Design Systems"],
  },
];
function tilt(e: MouseEvent<HTMLDivElement>) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = e.currentTarget.getBoundingClientRect();
  gsap.to(e.currentTarget, {
    rotateY: (e.clientX - r.left - r.width / 2) / 60,
    rotateX: -(e.clientY - r.top - r.height / 2) / 80,
    duration: 0.4,
  });
}
export function Team() {
  return (
    <section id="team" className="team section">
      <div id="studio" />
      <SectionLabel number="03">MEET GOKUL & NAGASURYA</SectionLabel>
      <div className="section-heading-row">
        <h2 className="reveal-heading">
          TWO PEOPLE.
          <br />
          WORKING TOGETHER.
        </h2>
        <p className="section-intro">
          You talk to the people who do the work.
          <br />
          From our first call to the final checks.
        </p>
      </div>
      <div className="team-grid">
        {people.map((p, i) => (
          <article className="person" key={p.name}>
            <div
              className="portrait"
              data-cursor="HELLO"
              onMouseMove={tilt}
              onMouseLeave={(e) =>
                gsap.to(e.currentTarget, { rotateX: 0, rotateY: 0, duration: 0.5 })
              }
            >
              <img src={p.image} alt={`Illustrated portrait of ${p.name}`} loading="lazy" />
              <span className="portrait-label">0{i + 1} / THE CO-FOUNDER</span>
              <Logo className="portrait-logo" />
            </div>
            <h3>{p.name}</h3>
            <span className="person-role">{p.role}</span>
            <p>{p.bio}</p>
            <div className="tags">
              {p.skills.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
            <div className="person-contact">
              <a href={`mailto:${p.email}`}>
                <Mail size={16} />
                <span>{p.email}</span>
                <span>↗</span>
              </a>
              <a href={`https://wa.me/${p.tel}`} target="_blank" rel="noreferrer">
                <Phone size={16} />
                <span>{p.phone}</span>
                <span>↗</span>
              </a>
              <div className="social-row">
                <a href={`https://github.com/${p.github}`} target="_blank" rel="noreferrer">
                  <Github size={16} />
                  GitHub ↗
                </a>
                <a href={`https://linkedin.com/in/${p.linkedin}`} target="_blank" rel="noreferrer">
                  <Linkedin size={16} />
                  LinkedIn ↗
                </a>
              </div>
              {/* Add Instagram once each founder supplies their handle. */}
              <a
                className="resume-link"
                href={p.resume}
                download={`${p.name.replace(" ", "-")}-Resume.pdf`}
              >
                <FileDown size={16} />
                Download {p.name.split(" ")[0]}’s Resume
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
