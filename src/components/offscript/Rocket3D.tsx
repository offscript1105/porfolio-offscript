import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { onIntroFinished } from "./intro";
import { EDGE_VERTICES, foldSheet, SHEET, sheetUvs, TRIANGLE_VERTICES } from "./paper-fold";
gsap.registerPlugin(ScrollTrigger, useGSAP);

// At this distance one 3D unit is one CSS pixel, so the sheet can land exactly on the form.
const CAMERA_DISTANCE = 1500;
const PAPER = "#ffffff";
const INK = "#1e4f2c";
// The dark reverse lightens as it reaches the dark enquiry section, so every fold stays visible.
const REVERSE = { flying: new THREE.Color(INK), landing: new THREE.Color("#a8c9b2") };
// Share of the landing at which the sheet is in place, then open, then handed to the real form.
const LANDING = { placed: 0.84, open: 0.88, form: 0.92 };

const clamp = THREE.MathUtils.clamp;
const mix = THREE.MathUtils.lerp;
const ease = THREE.MathUtils.smoothstep;

function pose(target: THREE.Quaternion, heading: number, pitch: number, roll: number) {
  return target
    .setFromAxisAngle(Z, heading)
    .multiply(step.setFromAxisAngle(X, pitch))
    .multiply(step.setFromAxisAngle(Y, roll));
}
const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const Z = new THREE.Vector3(0, 0, 1);
const step = new THREE.Quaternion();

function letterTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 896;
  const draw = canvas.getContext("2d");
  if (draw) {
    draw.fillStyle = PAPER;
    draw.fillRect(0, 0, 640, 896);
    draw.fillStyle = INK;
    draw.globalAlpha = 0.28;
    for (let y = 230; y < 800; y += 74) draw.fillRect(52, y, y > 700 ? 300 : 536, 2);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function shadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const draw = canvas.getContext("2d");
  if (draw) {
    const fade = draw.createRadialGradient(64, 64, 0, 64, 64, 64);
    fade.addColorStop(0, "rgba(30,79,44,.34)");
    fade.addColorStop(0.5, "rgba(30,79,44,.12)");
    fade.addColorStop(1, "rgba(30,79,44,0)");
    draw.fillStyle = fade;
    draw.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(canvas);
}

function PaperLetter() {
  const sheet = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  // Written only by GSAP; the frame loop below just draws these values.
  const guide = useRef({
    x: 0.815,
    y: 0.51,
    length: 390,
    heading: 0.95,
    pitch: -0.72,
    bank: -0.5,
    arrive: 0,
    roll: 0,
    lean: 0,
    lookX: 0,
    lookY: 0,
    land: 0,
    send: 0,
    closing: false,
  });
  const letterBox = useRef({ x: 0, y: 0, width: 600, height: 700 });
  const reverse = useRef<THREE.MeshLambertMaterial>(null);
  const creases = useRef<THREE.LineBasicMaterial>(null);
  const drawnFold = useRef(-1);
  const paper = useMemo(() => {
    const triangles = new THREE.BufferGeometry();
    triangles.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(TRIANGLE_VERTICES * 3), 3),
    );
    triangles.setAttribute("uv", new THREE.BufferAttribute(sheetUvs(), 2));
    const lines = new THREE.BufferGeometry();
    lines.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(EDGE_VERTICES * 3), 3),
    );
    return { triangles, lines, print: letterTexture(), shade: shadowTexture() };
  }, []);
  const turns = useMemo(() => ({ from: new THREE.Quaternion(), to: new THREE.Quaternion() }), []);
  useEffect(() => () => Object.values(paper).forEach((item) => item.dispose()), [paper]);

  useGSAP((_context, contextSafe) => {
    const g = guide.current;
    const slot = document.querySelector("[data-letter-slot]");
    if (!slot) return;
    const arrive = () =>
      gsap.fromTo(g, { arrive: 0 }, { arrive: 1, duration: 1.5, ease: "power3.out" });
    const stopWaiting = onIntroFinished(contextSafe?.(arrive) ?? arrive);

    const lean = gsap.quickTo(g, "lean", { duration: 0.5, ease: "power2.out" });
    // Follows the outer margin between sections, crossing the page only above the process steps.
    gsap
      .timeline({
        defaults: { ease: "sine.inOut" },
        scrollTrigger: {
          trigger: document.body,
          start: "top top",
          endTrigger: slot,
          end: "clamp(top 100%)",
          scrub: 1,
          onUpdate: (self) => lean(clamp(self.getVelocity() / 5000, -0.35, 0.35)),
        },
      })
      .to(g, { x: 0.968, y: 0.3, length: 130, heading: 2.7, bank: -0.6, duration: 0.14 })
      .to(g, { y: 0.68, heading: 2.3, bank: -0.3, duration: 0.2 })
      .to(g, { y: 0.28, heading: 2.8, bank: -0.7, duration: 0.2 })
      .to(g, { y: 0.6, heading: 2.2, bank: -0.3, duration: 0.18 })
      .to(g, { x: 0.6, y: 0.18, length: 150, heading: 1.5, bank: -0.7, duration: 0.14 })
      .to(g, { x: 0.86, y: 0.36, length: 190, heading: -1.9, bank: 0.6, duration: 0.14 });

    gsap.to(g, {
      land: 1,
      ease: "none",
      scrollTrigger: {
        trigger: slot,
        start: "clamp(top 100%)",
        end: "clamp(top 46%)",
        scrub: 0.8,
      },
    });

    document.querySelectorAll("#services,#team,#process").forEach((section) =>
      ScrollTrigger.create({
        trigger: section,
        start: "top 65%",
        onEnter: () =>
          gsap.to(g, { roll: `+=${Math.PI * 2}`, duration: 1.5, ease: "power2.inOut" }),
      }),
    );

    // Sending folds the letter back up and posts it; writing another one brings it back.
    const post = contextSafe?.(() => {
      g.closing = true;
      gsap.fromTo(g, { send: 0 }, { send: 1, duration: 2.1, ease: "none" });
    });
    const reopen = contextSafe?.(() => {
      g.closing = false;
      gsap.to(g, { send: 0, duration: 1.7, ease: "power1.out" });
    });
    const comeBack = contextSafe?.(() => {
      if (g.send < 1) return;
      g.send = 0;
      arrive();
    });
    if (comeBack)
      ScrollTrigger.create({ trigger: slot, start: "clamp(top 100%)", onLeaveBack: comeBack });

    const lookX = gsap.quickTo(g, "lookX", { duration: 0.6 });
    const lookY = gsap.quickTo(g, "lookY", { duration: 0.6 });
    const look = (event: MouseEvent) => {
      lookX((event.clientX / innerWidth - 0.5) * 0.35);
      lookY((event.clientY / innerHeight - 0.5) * 0.3);
    };
    window.addEventListener("mousemove", look);
    if (post) window.addEventListener("offscript-enquiry-sent", post);
    if (reopen) window.addEventListener("offscript-letter-reopen", reopen);
    return () => {
      stopWaiting();
      window.removeEventListener("mousemove", look);
      if (post) window.removeEventListener("offscript-enquiry-sent", post);
      if (reopen) window.removeEventListener("offscript-letter-reopen", reopen);
      document.querySelector<HTMLElement>("[data-letter]")?.style.removeProperty("opacity");
    };
  });

  useFrame(({ camera, size, clock }) => {
    const group = sheet.current;
    const wrapper = document.getElementById("paper-guide");
    if (!group || !shadow.current || !wrapper) return;
    const g = guide.current;
    const letter = document.querySelector<HTMLElement>("[data-letter]");
    if (camera instanceof THREE.PerspectiveCamera) {
      const fov = THREE.MathUtils.radToDeg(2 * Math.atan(size.height / 2 / CAMERA_DISTANCE));
      if (Math.abs(camera.fov - fov) > 0.001) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
    }

    const sending = g.send > 0;
    if (letter && g.land > 0 && !(sending && g.closing)) {
      const box = letter.getBoundingClientRect();
      letterBox.current = {
        x: box.left + box.width / 2,
        y: box.top + box.height / 2,
        width: box.width,
        height: box.height,
      };
    }
    // With the letter already posted there is no form to land on, so the guide stays away.
    const land = letter || sending ? g.land : 0;
    const refold = ease(g.send, 0, 0.55);
    const depart = Math.pow(clamp((g.send - 0.5) / 0.5, 0, 1), 2.2);
    const open = clamp(land / LANDING.open, 0, 1) * (1 - refold);
    const placed = ease(land, 0, LANDING.placed);
    const box = letterBox.current;

    if (Math.abs(open - drawnFold.current) > 0.0005) {
      drawnFold.current = open;
      const triangles = paper.triangles.getAttribute("position");
      const lines = paper.lines.getAttribute("position");
      foldSheet(open, triangles.array as Float32Array, lines.array as Float32Array);
      triangles.needsUpdate = true;
      lines.needsUpdate = true;
      paper.triangles.computeVertexNormals();
    }

    reverse.current?.color.lerpColors(REVERSE.flying, REVERSE.landing, ease(land, 0, 0.3));

    if (creases.current) creases.current.opacity = 1 - ease(open, 0.5, 1) * 0.7;

    const t = clock.elapsedTime;
    const away = 1 - g.arrive;
    const grown = placed * placed;
    const calm = 1 - placed;
    const flyX = g.x * size.width + away * size.width * 0.35;
    const flyY = g.y * size.height + away * 160 + Math.sin(t * 0.8) * 7;
    const flyScale = (g.length * clamp(size.width / 1440, 0.8, 1.25)) / SHEET.height;
    pose(
      turns.from,
      g.heading + g.lean - away * 0.5,
      g.pitch + g.lookY,
      g.bank + g.lookX + g.roll + Math.sin(t * 0.55) * 0.05,
    );
    turns.from.slerp(turns.to.identity(), placed);
    let x = mix(flyX, box.x, placed);
    let y = mix(flyY, box.y, placed) - Math.sin(placed * Math.PI) * 50;
    let scaleX = mix(flyScale, box.width / SHEET.width, grown);
    let scaleY = mix(flyScale, box.height / SHEET.height, grown);
    if (sending) {
      const small = 260 / SHEET.height;
      x = mix(x, box.x, refold) + depart * size.width * 0.45;
      y = mix(y, box.y, refold) - depart * (box.y + 320);
      scaleX = mix(scaleX, small, refold);
      scaleY = mix(scaleY, small, refold);
      turns.from.slerp(pose(turns.to, -0.7, -0.75, 0.45), refold);
    }
    group.quaternion.copy(turns.from);
    group.position.set(x - size.width / 2, size.height / 2 - y, 0);
    group.scale.set(scaleX, scaleY, Math.min(scaleX, scaleY));

    const lift = calm * (1 - refold);
    // The shadow sits deeper in the scene; spread it so it still falls right below the plane.
    const depth = 1 + 260 / CAMERA_DISTANCE;
    shadow.current.position.set(
      (x - size.width / 2) * depth,
      (size.height / 2 - y - flyScale * 0.7) * depth,
      -260,
    );
    shadow.current.scale.set(flyScale * 3.1 * lift, flyScale * 1.9 * lift, 1);

    // The flat sheet sits exactly over the form; swap them while they look the same.
    const handover = sending ? (g.closing ? 0 : 1 - clamp(g.send / 0.08, 0, 1)) : 1;
    const formShown = ease(land, LANDING.open, LANDING.form) * handover;
    const sheetShown = 1 - ease(land, LANDING.form, 1) * handover;
    const visible = letter || sending ? sheetShown : 1 - ease(g.land, 0, 0.3);
    wrapper.style.opacity = visible.toFixed(3);
    if (letter) letter.style.opacity = formShown.toFixed(3);
    wrapper.style.setProperty(
      "--hero-note",
      (g.arrive * (g.x < 0.83 && g.y > 0.5 ? 1 : 0)).toFixed(2),
    );
    wrapper.dataset["open"] = open.toFixed(2);
    if (!wrapper.hasAttribute("data-scene-ready")) wrapper.setAttribute("data-scene-ready", "true");
  });

  return (
    <>
      <mesh ref={shadow} renderOrder={-1}>
        <planeGeometry />
        <meshBasicMaterial map={paper.shade} transparent depthWrite={false} />
      </mesh>
      <group ref={sheet}>
        <mesh geometry={paper.triangles} frustumCulled={false}>
          <meshLambertMaterial
            map={paper.print}
            polygonOffset
            polygonOffsetFactor={1}
            polygonOffsetUnits={1}
          />
        </mesh>
        <mesh geometry={paper.triangles} frustumCulled={false}>
          <meshLambertMaterial
            ref={reverse}
            color={INK}
            side={THREE.BackSide}
            polygonOffset
            polygonOffsetFactor={1}
            polygonOffsetUnits={1}
          />
        </mesh>
        <lineSegments geometry={paper.lines} frustumCulled={false}>
          <lineBasicMaterial ref={creases} color="#8fa596" transparent />
        </lineSegments>
      </group>
    </>
  );
}

export default function Rocket3D() {
  return (
    <div id="paper-guide" className="paper-guide" aria-hidden="true">
      <Canvas
        flat
        dpr={[1, 1.5]}
        resize={{ scroll: false }}
        camera={{ position: [0, 0, CAMERA_DISTANCE], fov: 35, near: 300, far: 3000 }}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={Math.PI * 0.68} />
        <directionalLight position={[-0.5, 0.7, 1]} intensity={Math.PI * 0.46} />
        <PaperLetter />
      </Canvas>
      <span className="guide-note">
        THIS PAGE GOES
        <br />
        SOMEWHERE. FOLLOW IT. ↘
      </span>
    </div>
  );
}
