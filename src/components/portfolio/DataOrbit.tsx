import { Canvas, useFrame } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import heroProfile from "@/assets/hero-profile.png";

const readThemeColor = (token: string) => {
  const value = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  const parts = value.match(/(-?[\d.]+)\s+(-?[\d.]+)%\s+(-?[\d.]+)%/);
  if (!parts) return new THREE.Color(0xffffff);
  return new THREE.Color().setHSL(Number(parts[1]) / 360, Number(parts[2]) / 100, Number(parts[3]) / 100);
};

type OrbitSceneProps = {
  active: boolean;
  primary: THREE.Color;
  secondary: THREE.Color;
  quiet: THREE.Color;
};

const OrbitScene = ({ active, primary, secondary, quiet }: OrbitSceneProps) => {
  const rig = useRef<THREE.Group>(null);
  const nodes = useMemo(
    () =>
      Array.from({ length: 18 }, (_, index) => {
        const angle = (index / 18) * Math.PI * 2;
        const latitude = Math.sin(index * 2.1) * 0.26;
        const radius = index % 3 === 0 ? 1.48 : 1.32;
        return {
          position: [Math.cos(angle) * radius, latitude, Math.sin(angle) * radius] as [number, number, number],
          size: index % 4 === 0 ? 0.035 : 0.022,
        };
      }),
    [],
  );

  useFrame(({ pointer }, delta) => {
    if (!rig.current) return;
    rig.current.rotation.y += delta * (active ? 0.18 : 0);
    rig.current.rotation.x = THREE.MathUtils.damp(rig.current.rotation.x, active ? -pointer.y * 0.18 : 0, 5, delta);
    rig.current.rotation.z = THREE.MathUtils.damp(rig.current.rotation.z, active ? pointer.x * 0.08 : 0, 5, delta);
  });

  return (
    <group ref={rig}>
      <mesh rotation={[0.92, 0.2, 0.12]}>
        <torusGeometry args={[1.26, 0.009, 8, 96]} />
        <meshBasicMaterial color={secondary} transparent opacity={0.55} depthWrite={false} />
      </mesh>
      <mesh rotation={[0.25, 1.08, -0.34]}>
        <torusGeometry args={[1.48, 0.007, 8, 96]} />
        <meshBasicMaterial color={primary} transparent opacity={0.48} depthWrite={false} />
      </mesh>
      <mesh rotation={[1.46, 0.34, 0.8]}>
        <torusGeometry args={[1.04, 0.005, 8, 96]} />
        <meshBasicMaterial color={quiet} transparent opacity={0.52} depthWrite={false} />
      </mesh>
      {nodes.map((node, index) => (
        <mesh key={index} position={node.position}>
          <sphereGeometry args={[node.size, 8, 8]} />
          <meshBasicMaterial color={index % 2 ? secondary : primary} />
        </mesh>
      ))}
      <mesh>
        <sphereGeometry args={[1.62, 24, 24]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
};

const DataOrbit = () => {
  const prefersReducedMotion = useReducedMotion();
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null);
  const [themeVersion, setThemeVersion] = useState(0);
  const motionActive = motionOverride ?? !prefersReducedMotion;

  useEffect(() => {
    const observer = new MutationObserver(() => setThemeVersion((version) => version + 1));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const palette = useMemo(
    () => ({
      primary: readThemeColor("--primary"),
      secondary: readThemeColor("--secondary"),
      quiet: readThemeColor("--border"),
    }),
    [themeVersion],
  );

  return (
    <div className="relative aspect-square w-[min(74vw,22rem)] select-none sm:w-72 lg:w-80 xl:w-[22rem]">
      <button
        type="button"
        aria-label={`${motionActive ? "Pause" : "Play"} the animated 3D data orbit`}
        aria-pressed={motionActive}
        aria-describedby="premsagar-data-orbit-hint"
        onClick={() => setMotionOverride(!motionActive)}
        className="absolute inset-0 z-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
      >
        <Canvas
          aria-hidden="true"
          camera={{ position: [0, 0, 5.2], fov: 40 }}
          dpr={[1, 1.35]}
          frameloop={motionActive ? "always" : "demand"}
          gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
        >
          <OrbitScene active={motionActive} {...palette} />
        </Canvas>
      </button>

      <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full p-1 bg-background/80 shadow-[var(--gradient-glow)]">
        <img
          src={heroProfile}
          alt="Premsagar, aspiring Data Analyst skilled in SQL, Power BI and Excel"
          width={320}
          height={320}
          className="aspect-square w-full rounded-full border border-border/80 object-cover object-top"
          loading="eager"
        />
      </div>

      <span className="pointer-events-none absolute right-0 top-[16%] z-20 rounded-full border border-border bg-card/90 px-3 py-1.5 text-[10px] font-medium tracking-[0.14em] text-muted-foreground shadow-sm backdrop-blur-sm">
        POWER BI
      </span>
      <span className="pointer-events-none absolute bottom-[16%] left-0 z-20 rounded-full border border-border bg-card/90 px-3 py-1.5 text-[10px] font-medium tracking-[0.14em] text-muted-foreground shadow-sm backdrop-blur-sm">
        DATA → DECISIONS
      </span>
      <p id="premsagar-data-orbit-hint" className="sr-only">
        Move your pointer or touch the orbit to change its perspective. Use the button to pause or play its motion.
      </p>
    </div>
  );
};

export default DataOrbit;