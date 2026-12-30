import { useRef, useMemo, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger, useGSAP);
function ScriptPlane() {
  const group = useRef<THREE.Group>(null);
  const motion = useRef({ fold: 0, turn: 0, loop: 0, crease: 0 });
  const wings = useRef<(THREE.Mesh | null)[]>([]);
  const pointer = useRef({ x: 0, y: 0 });
  const sheets = useMemo(() => {
    const vertices = [
      [-2.5, -0.55, 0, 2.5, 0.25, 0, -0.9, 1.05, -0.55],
      [-2.5, -0.55, 0, -0.9, 1.05, -0.55, -0.45, -0.18, -0.9],
      [-2.5, -0.55, 0, -0.45, -0.18, -0.9, 2.5, 0.25, 0],
      [-2.5, -0.55, 0, 2.5, 0.25, 0, 0.05, -1.25, 0.25],
    ];
    return vertices.map((v) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
      geo.computeVertexNormals();
      return geo;
    });
  }, []);
  useEffect(() => () => sheets.forEach((s) => s.dispose()), [sheets]);
  useGSAP(() => {
    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: document.body,
        start: "top top",
        end: "bottom bottom",
        scrub: 1,
        onUpdate: (self) => {
          motion.current.turn = self.direction * 0.15;
        },
      },
    });
    timeline.to(motion.current, { fold: Math.PI * 2, duration: 1 });
    gsap.fromTo(motion.current, { crease: 0.5 }, { crease: 0, duration: 1.4, delay: 1.1 });
    document.querySelectorAll("#services,#team,#process,#contact").forEach((section) => {
      ScrollTrigger.create({
        trigger: section,
        start: "top 70%",
        onEnter: () =>
          gsap.to(motion.current, {
            loop: motion.current.loop + Math.PI * 2,
            duration: 1.6,
            ease: "power2.inOut",
          }),
      });
    });
    const move = (e: MouseEvent) => {
      pointer.current = {
        x: (e.clientX / innerWidth - 0.5) * 0.3,
        y: (e.clientY / innerHeight - 0.5) * 0.25,
      };
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  });
  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.elapsedTime;
    group.current.rotation.set(
      -0.35 + pointer.current.y,
      0.15 + pointer.current.x,
      -0.36 + Math.sin(t * 0.5) * 0.035 + motion.current.turn,
    );
    group.current.position.y = Math.sin(t * 0.7) * 0.1;
    group.current.rotation.y += Math.sin(motion.current.fold) * 0.35 + motion.current.loop;
    wings.current.forEach((wing, index) => {
      if (wing)
        wing.rotation.x = index === 3 ? motion.current.crease : -motion.current.crease * 0.3;
    });
    const wrapper = document.getElementById("paper-guide");
    if (wrapper && !wrapper.hasAttribute("data-scene-ready"))
      wrapper.setAttribute("data-scene-ready", "true");
  });
  return (
    <group ref={group}>
      {sheets.map((geo, i) => (
        <mesh
          key={i}
          geometry={geo}
          ref={(mesh) => {
            wings.current[i] = mesh;
          }}
        >
          <meshStandardMaterial
            color={["#f5f2e8", "#d3d0c8", "#e2ded5", "#e7e3da"][i] ?? "#f5f2e8"}
            roughness={0.9}
            metalness={0}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
      <Line
        points={[
          [-2.45, -0.55, 0.015],
          [2.4, 0.25, 0.015],
        ]}
        color="#9e9a8f"
        lineWidth={0.55}
      />
      <Line
        points={[
          [-1.4, 0.06, 0.06],
          [-0.6, 0.2, 0.07],
          [-0.2, 0.25, 0.06],
        ]}
        color="#827d72"
        lineWidth={1}
      />
      <Line
        points={[
          [-1.1, 0.2, -0.05],
          [-0.45, 0.33, -0.15],
        ]}
        color="#b3aea3"
        lineWidth={1}
      />
    </group>
  );
}
export default function Rocket3D() {
  const wrapper = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (!wrapper.current) return;
      const depart = () =>
        gsap.to(wrapper.current, {
          x: innerWidth * 0.5,
          y: -500,
          opacity: 0,
          duration: 1.4,
          ease: "power2.in",
        });
      window.addEventListener("offscript-enquiry-sent", depart);
      gsap
        .timeline({
          scrollTrigger: {
            trigger: document.body,
            start: "top top",
            end: "bottom bottom",
            scrub: 1,
          },
        })
        .to(wrapper.current, { scale: 0.5, x: 70, y: -90, duration: 0.15 })
        .to(wrapper.current, { y: 160, x: -30, duration: 0.2 })
        .to(wrapper.current, { y: 80, x: 80, duration: 0.2 })
        .to(wrapper.current, { y: 250, x: -180, duration: 0.2 })
        .to(wrapper.current, { y: 80, x: 40, opacity: 0.45, duration: 0.25 });
      return () => window.removeEventListener("offscript-enquiry-sent", depart);
    },
    { scope: wrapper },
  );
  return (
    <div id="paper-guide" ref={wrapper} className="paper-guide" aria-hidden="true">
      <svg className="paper-trail" viewBox="0 0 500 400">
        <path d="M 230 210 C 120 270, 120 180, 200 140 C 290 90, 350 240, 225 320 C 180 350, 70 370, 15 375" />
      </svg>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 7], fov: 38, near: 0.1, far: 30 }}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={1.4} />
        <directionalLight position={[1, 5, 6]} intensity={3} />
        <ScriptPlane />
      </Canvas>
      <span className="guide-note">
        A LITTLE OFFSCRIPT.
        <br />
        FOLLOW ALONG. ↘
      </span>
    </div>
  );
}
