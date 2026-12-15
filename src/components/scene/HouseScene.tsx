"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import {
  ArchitecturalHouse,
  type BuildPhase,
  type HouseModelKey,
  type LightingMode,
} from "./HouseModels";

export interface HouseSceneProps {
  model: HouseModelKey;
  phase: BuildPhase;
  lighting: LightingMode;
  exploded?: boolean;
  enableZoom?: boolean;
  cameraPosition?: [number, number, number];
  autoRotateSpeed?: number;
}

/**
 * Keeps the 3D house cleanly framed on both desktop and narrow mobile viewports,
 * and gently pulls back / raises the target whenever exploded cutaway toggles.
 * Does not fight user dragging or zooming after settling.
 */
function CameraRig({
  basePosition,
  exploded,
  controlsRef,
}: {
  basePosition: [number, number, number];
  exploded: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const { camera, size } = useThree();
  const desiredPos = useRef(new THREE.Vector3(...basePosition));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.45, 0));
  const animating = useRef(true);
  const bx = basePosition[0];
  const by = basePosition[1];
  const bz = basePosition[2];

  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const aspectScale =
      aspect < 0.85 ? 1.52 : aspect < 1.05 ? 1.34 : aspect < 1.25 ? 1.15 : 1.0;
    const explodeScale = exploded ? 1.24 : 1.0;
    const s = aspectScale * explodeScale;

    desiredPos.current.set(bx * s, by * s + (exploded ? 1.6 : 0), bz * s);
    desiredTarget.current.set(0, exploded ? 1.35 : 0.45, 0);
    animating.current = true;
  }, [bx, by, bz, exploded, size.width, size.height]);

  useFrame((_, rawDelta) => {
    if (!animating.current) return;
    const dt = Math.min(rawDelta, 0.05);
    const k = 1 - Math.exp(-5.5 * dt);
    camera.position.lerp(desiredPos.current, k);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget.current, k);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(desiredPos.current) < 0.04) {
      camera.position.copy(desiredPos.current);
      if (controlsRef.current) {
        controlsRef.current.target.copy(desiredTarget.current);
        controlsRef.current.update();
      }
      animating.current = false;
    }
  });

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const cancel = () => {
      animating.current = false;
    };
    controls.addEventListener("start", cancel);
    return () => {
      controls.removeEventListener("start", cancel);
    };
  }, [controlsRef]);

  return null;
}

export default function HouseScene({
  model,
  phase,
  lighting,
  exploded = false,
  enableZoom = false,
  cameraPosition = [14.2, 8.2, 15.0],
  autoRotateSpeed = 0.09,
}: HouseSceneProps) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  if (contextLost) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#07162e] p-6 text-center text-sm text-blue-100/80">
        Visualização 3D pausada pelo navegador. Recarregue a página para
        reativar a maquete interativa.
      </div>
    );
  }

  const isTwilight = lighting === "twilight";
  const isBlueprint = phase === "blueprint";

  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: cameraPosition, fov: 34, near: 0.1, far: 140 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: isTwilight ? 1.18 : 1.04,
      }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        canvas.addEventListener(
          "webglcontextlost",
          (e) => {
            e.preventDefault();
            setContextLost(true);
          },
          false,
        );
      }}
      className="h-full w-full cursor-grab active:cursor-grabbing"
    >
      {/* Procedural studio lighting (100% offline, zero CDN dependency) */}
      <ambientLight
        intensity={isBlueprint ? 0.6 : isTwilight ? 0.54 : 0.68}
        color={isBlueprint ? "#7cc0ff" : isTwilight ? "#9ec0e6" : "#f5f7fa"}
      />
      <hemisphereLight
        intensity={isBlueprint ? 0.45 : isTwilight ? 0.62 : 0.72}
        color={isTwilight ? "#79a8e2" : "#dcebff"}
        groundColor={isTwilight ? "#23344a" : "#8c8273"}
      />
      {/* Main directional key light */}
      <directionalLight
        position={isTwilight ? [-9, 13, 10] : [11, 16, 10]}
        intensity={isBlueprint ? 0.95 : isTwilight ? 1.55 : 2.15}
        color={isBlueprint ? "#93c5fd" : isTwilight ? "#ffd9b0" : "#fff6e6"}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={1}
        shadow-camera-far={42}
        shadow-bias={-0.0005}
      />
      {/* Warm front architectural fill so facade, stone & wood louvers read crisply */}
      <directionalLight
        position={[10, 7, 13]}
        intensity={isBlueprint ? 0.55 : isTwilight ? 0.95 : 0.55}
        color={isBlueprint ? "#60a5fa" : "#ffe6c7"}
      />
      {/* Cool architectural rim light */}
      <directionalLight
        position={[10, 9, -11]}
        intensity={isBlueprint ? 1.1 : isTwilight ? 1.05 : 0.48}
        color="#60b0ff"
      />
      {/* Warm architectural interior glow fills in twilight delivery */}
      {isTwilight && phase === "delivery" ? (
        <>
          <pointLight
            position={[0.6, 0.9, 1.9]}
            intensity={9}
            distance={14}
            decay={2}
            color="#ffb54c"
          />
          <pointLight
            position={[0.2, 2.55, 2.0]}
            intensity={8}
            distance={12}
            decay={2}
            color="#ffc46b"
          />
        </>
      ) : null}

      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={isTwilight ? 1.45 : 1.8}
          position={[0, 10, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[20, 20, 1]}
          color={isTwilight ? "#3c6cb0" : "#e8f2ff"}
        />
        <Lightformer
          form="rect"
          intensity={isTwilight ? 2.6 : 1.4}
          position={[-12, 4, 8]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[12, 7, 1]}
          color={isTwilight ? "#f5a623" : "#fff5e4"}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          position={[12, 5, -8]}
          rotation={[0, -Math.PI / 1.5, 0]}
          scale={[12, 6, 1]}
          color="#5ca9ff"
        />
      </Environment>

      <ArchitecturalHouse
        key={model}
        model={model}
        phase={phase}
        lighting={lighting}
        exploded={exploded}
        autoRotateSpeed={autoRotateSpeed}
        reducedMotion={reducedMotion}
      />

      {!isBlueprint ? (
        <ContactShadows
          position={[0, -1.36, 0]}
          opacity={isTwilight ? 0.55 : 0.36}
          scale={20}
          blur={2.1}
          far={8}
          color="#020814"
        />
      ) : null}

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        enableZoom={enableZoom}
        enableDamping
        dampingFactor={0.06}
        minDistance={9}
        maxDistance={30}
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI / 2 - 0.14}
        target={[0, 0.45, 0]}
      />
      <CameraRig
        basePosition={cameraPosition}
        exploded={exploded}
        controlsRef={controlsRef}
      />
    </Canvas>
  );
}
