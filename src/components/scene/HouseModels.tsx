"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Edges } from "@react-three/drei";
import * as THREE from "three";

export type BuildPhase = "blueprint" | "structure" | "delivery";
export type LightingMode = "twilight" | "day";
export type HouseModelKey = "diamante-250" | "terrea-200" | "ouro-100";

interface BlockProps {
  position: [number, number, number];
  size: [number, number, number];
  kind:
    | "stucco"
    | "charcoal"
    | "stone"
    | "wood"
    | "glass"
    | "interiorGlow"
    | "concrete"
    | "column"
    | "masonry"
    | "furniture"
    | "darkMetal"
    | "grass"
    | "paving"
    | "water";
  phase: BuildPhase;
  lighting: LightingMode;
  castShadow?: boolean;
  receiveShadow?: boolean;
  rotation?: [number, number, number];
}

function getMaterialConfig(
  kind: BlockProps["kind"],
  phase: BuildPhase,
  lighting: LightingMode,
) {
  const isTwilight = lighting === "twilight";

  if (phase === "blueprint") {
    if (kind === "column") {
      return {
        color: "#52a8ff",
        emissive: "#2f82e6",
        emissiveIntensity: 0.75,
        opacity: 0.85,
        transparent: true,
        edgeColor: "#bae0ff",
        roughness: 0.3,
        metalness: 0.1,
      };
    }
    if (kind === "water") {
      return {
        color: "#0e4d8a",
        emissive: "#1a7cd4",
        emissiveIntensity: 0.45,
        opacity: 0.4,
        transparent: true,
        edgeColor: "#7cc8ff",
        roughness: 0.2,
        metalness: 0.1,
      };
    }
    if (kind === "glass" || kind === "interiorGlow") {
      return {
        color: "#1e63b8",
        emissive: "#1e63b8",
        emissiveIntensity: 0.2,
        opacity: 0.12,
        transparent: true,
        edgeColor: "#6db8ff",
        roughness: 0.2,
        metalness: 0.1,
      };
    }
    if (kind === "furniture") {
      return {
        color: "#2b6cb0",
        emissive: "#2b6cb0",
        emissiveIntensity: 0.2,
        opacity: 0.22,
        transparent: true,
        edgeColor: "#93c5fd",
        roughness: 0.5,
        metalness: 0.0,
      };
    }
    return {
      color: "#0d2b5b",
      emissive: "#103b7a",
      emissiveIntensity: 0.32,
      opacity: 0.28,
      transparent: true,
      edgeColor: "#52a8ff",
      roughness: 0.4,
      metalness: 0.1,
    };
  }

  if (phase === "structure") {
    if (kind === "column" || kind === "concrete") {
      return {
        color: "#9aa0a6",
        emissive: "#000000",
        emissiveIntensity: 0,
        opacity: 1,
        transparent: false,
        edgeColor: "#555c64",
        roughness: 0.88,
        metalness: 0.05,
      };
    }
    if (kind === "stucco" || kind === "stone" || kind === "masonry") {
      return {
        color: "#b87456", // refined ceramic brick tone
        emissive: "#000000",
        emissiveIntensity: 0,
        opacity: 0.96,
        transparent: false,
        edgeColor: "#7a442d",
        roughness: 0.92,
        metalness: 0.0,
      };
    }
    if (kind === "charcoal") {
      return {
        color: "#767d85",
        emissive: "#000000",
        emissiveIntensity: 0,
        opacity: 0.94,
        transparent: false,
        edgeColor: "#484e54",
        roughness: 0.85,
        metalness: 0.05,
      };
    }
    if (kind === "water") {
      return {
        color: "#6b737c",
        emissive: "#000000",
        emissiveIntensity: 0,
        opacity: 0.9,
        transparent: false,
        edgeColor: "#3e454c",
        roughness: 0.9,
        metalness: 0.0,
      };
    }
    if (kind === "glass" || kind === "interiorGlow" || kind === "wood") {
      return {
        color: "#5b8cc4",
        emissive: "#1b4d89",
        emissiveIntensity: 0.1,
        opacity: 0.09,
        transparent: true,
        edgeColor: "#89b8eb",
        roughness: 0.4,
        metalness: 0.1,
      };
    }
    return {
      color: "#c8c4bc",
      emissive: "#000000",
      emissiveIntensity: 0,
      opacity: 0.8,
      transparent: true,
      edgeColor: undefined,
      roughness: 0.88,
      metalness: 0.0,
    };
  }

  // Delivery (finished PBR architectural aesthetic)
  switch (kind) {
    case "stucco":
      return {
        color: "#f0ece4",
        emissive: "#000000",
        emissiveIntensity: 0,
        opacity: 1,
        transparent: false,
        edgeColor: undefined,
        roughness: 0.82,
        metalness: 0.02,
      };
    case "charcoal":
      return {
        color: "#1e2633",
        emissive: "#000000",
        emissiveIntensity: 0,
        opacity: 1,
        transparent: false,
        edgeColor: undefined,
        roughness: 0.62,
        metalness: 0.18,
      };
    case "stone":
      return {
        color: "#beb9b0",
        emissive: "#000000",
        emissiveIntensity: 0,
        opacity: 1,
        transparent: false,
        edgeColor: undefined,
        roughness: 0.9,
        metalness: 0.02,
      };
    case "wood":
      return {
        color: "#b07446",
        emissive: "#4a2409",
        emissiveIntensity: isTwilight ? 0.3 : 0.04,
        opacity: 1,
        transparent: false,
        edgeColor: undefined,
        roughness: 0.62,
        metalness: 0.04,
      };
    case "glass":
      return {
        color: isTwilight ? "#2b4d70" : "#7fa9c9",
        emissive: isTwilight ? "#1f3e5c" : "#000000",
        emissiveIntensity: isTwilight ? 0.25 : 0,
        opacity: 0.48,
        transparent: true,
        edgeColor: undefined,
        roughness: 0.08,
        metalness: 0.72,
      };
    case "interiorGlow":
      return {
        color: isTwilight ? "#ffd99c" : "#ebe5d9",
        emissive: isTwilight ? "#ffae3d" : "#fff4e0",
        emissiveIntensity: isTwilight ? 1.55 : 0.22,
        opacity: 1,
        transparent: false,
        edgeColor: undefined,
        roughness: 0.7,
        metalness: 0.0,
      };
    case "concrete":
    case "column":
      return {
        color: "#c9c4bb",
        emissive: "#000000",
        emissiveIntensity: 0,
        opacity: 1,
        transparent: false,
        edgeColor: undefined,
        roughness: 0.85,
        metalness: 0.05,
      };
    case "darkMetal":
      return {
        color: "#141a24",
        emissive: "#000000",
        emissiveIntensity: 0,
        opacity: 1,
        transparent: false,
        edgeColor: undefined,
        roughness: 0.35,
        metalness: 0.75,
      };
    case "furniture":
      return {
        color: "#e2ddd4",
        emissive: "#000000",
        emissiveIntensity: 0,
        opacity: 1,
        transparent: false,
        edgeColor: undefined,
        roughness: 0.78,
        metalness: 0.02,
      };
    case "grass":
      return {
        color: isTwilight ? "#2e4a38" : "#4b7152",
        emissive: "#000000",
        emissiveIntensity: 0,
        opacity: 1,
        transparent: false,
        edgeColor: undefined,
        roughness: 0.96,
        metalness: 0.0,
      };
    case "paving":
      return {
        color: "#d9d4cb",
        emissive: "#000000",
        emissiveIntensity: 0,
        opacity: 1,
        transparent: false,
        edgeColor: undefined,
        roughness: 0.88,
        metalness: 0.02,
      };
    case "water":
      return {
        color: isTwilight ? "#18b5d4" : "#28b8d6",
        emissive: isTwilight ? "#0e8fb3" : "#0a5e78",
        emissiveIntensity: isTwilight ? 0.75 : 0.15,
        opacity: 0.86,
        transparent: true,
        edgeColor: undefined,
        roughness: 0.08,
        metalness: 0.25,
      };
    default:
      return {
        color: "#d8d3ca",
        emissive: "#000000",
        emissiveIntensity: 0,
        opacity: 1,
        transparent: false,
        edgeColor: undefined,
        roughness: 0.85,
        metalness: 0.0,
      };
  }
}

function Block({
  position,
  size,
  kind,
  phase,
  lighting,
  castShadow = true,
  receiveShadow = true,
  rotation = [0, 0, 0],
}: BlockProps) {
  const mat = useMemo(
    () => getMaterialConfig(kind, phase, lighting),
    [kind, phase, lighting],
  );

  return (
    <mesh
      position={position}
      rotation={rotation}
      castShadow={castShadow && !mat.transparent}
      receiveShadow={receiveShadow}
    >
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={mat.color}
        emissive={mat.emissive}
        emissiveIntensity={mat.emissiveIntensity}
        roughness={mat.roughness}
        metalness={mat.metalness}
        transparent={mat.transparent}
        opacity={mat.opacity}
        depthWrite={!mat.transparent || mat.opacity > 0.85}
      />
      {mat.edgeColor ? (
        <Edges
          threshold={15}
          color={mat.edgeColor}
          scale={1.002}
          renderOrder={2}
        />
      ) : null}
    </mesh>
  );
}

function WoodLouvers({
  start,
  count,
  spacing,
  slatSize,
  axis = "x",
  phase,
  lighting,
}: {
  start: [number, number, number];
  count: number;
  spacing: number;
  slatSize: [number, number, number];
  axis?: "x" | "z";
  phase: BuildPhase;
  lighting: LightingMode;
}) {
  if (phase === "structure") return null;
  const items = Array.from({ length: count }, (_, i) => i);
  return (
    <group>
      {items.map((i) => (
        <Block
          key={i}
          kind="wood"
          phase={phase}
          lighting={lighting}
          size={slatSize}
          position={[
            start[0] + (axis === "x" ? i * spacing : 0),
            start[1],
            start[2] + (axis === "z" ? i * spacing : 0),
          ]}
        />
      ))}
    </group>
  );
}

function SoffitLights({
  positions,
  phase,
  lighting,
}: {
  positions: [number, number, number][];
  phase: BuildPhase;
  lighting: LightingMode;
}) {
  if (phase !== "delivery") return null;
  const intensity = lighting === "twilight" ? 2.4 : 0.45;
  return (
    <group>
      {positions.map((pos, idx) => (
        <mesh key={idx} position={pos} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.08, 16]} />
          <meshStandardMaterial
            color="#fff2cc"
            emissive="#f5a623"
            emissiveIntensity={intensity}
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

function ArchitecturalTree({
  position,
  scale = 1,
  phase,
  lighting,
}: {
  position: [number, number, number];
  scale?: number;
  phase: BuildPhase;
  lighting: LightingMode;
}) {
  const isBlueprint = phase === "blueprint";
  const isStructure = phase === "structure";
  const isTwilight = lighting === "twilight";
  const foliageColor = isBlueprint
    ? "#1d5fa3"
    : isStructure
      ? "#9aa0a6"
      : isTwilight
        ? "#2a4e39"
        : "#456e4d";

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.75, 0]} castShadow={!isBlueprint}>
        <cylinderGeometry args={[0.045, 0.075, 1.5, 8]} />
        <meshStandardMaterial
          color={isBlueprint ? "#3b93e8" : "#6b5544"}
          transparent={isBlueprint || isStructure}
          opacity={isBlueprint ? 0.35 : isStructure ? 0.3 : 1}
          roughness={0.9}
        />
      </mesh>
      <mesh position={[0, 1.65, 0]} castShadow={!isBlueprint}>
        <dodecahedronGeometry args={[0.56, 1]} />
        <meshStandardMaterial
          color={foliageColor}
          transparent={isBlueprint || isStructure}
          opacity={isBlueprint ? 0.22 : isStructure ? 0.25 : 1}
          roughness={0.92}
        />
        {isBlueprint ? <Edges color="#52a8ff" threshold={25} /> : null}
      </mesh>
      <mesh position={[0.26, 1.4, 0.16]} castShadow={!isBlueprint}>
        <dodecahedronGeometry args={[0.34, 1]} />
        <meshStandardMaterial
          color={foliageColor}
          transparent={isBlueprint || isStructure}
          opacity={isBlueprint ? 0.2 : isStructure ? 0.22 : 1}
          roughness={0.92}
        />
      </mesh>
    </group>
  );
}

function Pool({
  position,
  size,
  phase,
  lighting,
  hasBeachDeck = false,
}: {
  position: [number, number, number];
  size: [number, number];
  phase: BuildPhase;
  lighting: LightingMode;
  hasBeachDeck?: boolean;
}) {
  const waterRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (!waterRef.current || phase !== "delivery") return;
    const base = lighting === "twilight" ? 0.72 : 0.14;
    waterRef.current.emissiveIntensity =
      base + Math.sin(clock.elapsedTime * 1.9) * (lighting === "twilight" ? 0.12 : 0.03);
  });

  const [w, d] = size;
  const isTwilight = lighting === "twilight";

  return (
    <group position={position}>
      {/* Pool coping border */}
      <Block
        kind="paving"
        phase={phase}
        lighting={lighting}
        position={[0, 0.03, 0]}
        size={[w + 0.32, 0.06, d + 0.32]}
        castShadow={false}
      />
      {/* Prainha (shallow sun deck) */}
      {hasBeachDeck ? (
        <Block
          kind="paving"
          phase={phase}
          lighting={lighting}
          position={[-w * 0.32, 0.055, 0]}
          size={[w * 0.34, 0.05, d - 0.06]}
          castShadow={false}
        />
      ) : null}
      {/* Water surface */}
      <mesh position={[0, 0.075, 0]} receiveShadow>
        <boxGeometry args={[w, 0.03, d]} />
        <meshStandardMaterial
          ref={waterRef}
          color={
            phase === "blueprint"
              ? "#1565b8"
              : phase === "structure"
                ? "#767e87"
                : isTwilight
                  ? "#17b8d8"
                  : "#2cc0de"
          }
          emissive={
            phase === "blueprint"
              ? "#3b93e8"
              : phase === "structure"
                ? "#000000"
                : isTwilight
                  ? "#0c8eb2"
                  : "#0e647d"
          }
          emissiveIntensity={
            phase === "blueprint" ? 0.45 : isTwilight ? 0.72 : 0.14
          }
          roughness={phase === "structure" ? 0.9 : 0.08}
          metalness={phase === "structure" ? 0 : 0.22}
          transparent
          opacity={phase === "structure" ? 0.85 : 0.84}
        />
        {phase === "blueprint" ? <Edges color="#8bd0ff" /> : null}
      </mesh>
    </group>
  );
}

function StructuralGridColumns({
  coords,
  height,
  yOffset = 0,
  phase,
  lighting,
}: {
  coords: [number, number][];
  height: number;
  yOffset?: number;
  phase: BuildPhase;
  lighting: LightingMode;
}) {
  if (phase === "delivery") return null;
  return (
    <group>
      {coords.map(([x, z], i) => (
        <Block
          key={i}
          kind="column"
          phase={phase}
          lighting={lighting}
          position={[x, yOffset + height / 2, z]}
          size={[0.18, height, 0.18]}
        />
      ))}
    </group>
  );
}

/**
 * 1. Casa Padrão Diamante — 250 m² (2 pavimentos, balanço grafite, ripado, pedra, piscina + prainha)
 */
function Diamante250({
  phase,
  lighting,
  exploded,
}: {
  phase: BuildPhase;
  lighting: LightingMode;
  exploded: boolean;
}) {
  const upperRef = useRef<THREE.Group>(null);
  const roofRef = useRef<THREE.Group>(null);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const k = 1 - Math.exp(-5.5 * dt);
    if (upperRef.current) {
      upperRef.current.position.y = THREE.MathUtils.lerp(
        upperRef.current.position.y,
        exploded ? 1.2 : 0,
        k,
      );
    }
    if (roofRef.current) {
      roofRef.current.position.y = THREE.MathUtils.lerp(
        roofRef.current.position.y,
        exploded ? 2.25 : 0,
        k,
      );
    }
  });

  const colCoords: [number, number][] = [
    [-3.1, -1.9],
    [-0.9, -1.9],
    [1.3, -1.9],
    [3.3, -1.9],
    [-3.1, 0.4],
    [-0.9, 0.4],
    [1.3, 0.4],
    [3.3, 0.4],
    [-3.1, 2.0],
    [0.2, 2.0],
    [3.3, 2.0],
  ];

  return (
    <group position={[0, 0.18, 0]}>
      {/* Ground slab / grade beam */}
      <Block
        kind="concrete"
        phase={phase}
        lighting={lighting}
        position={[0.1, 0.1, 0]}
        size={[7.0, 0.2, 4.8]}
      />
      {/* Front driveway & floating steps */}
      <Block
        kind="paving"
        phase={phase}
        lighting={lighting}
        position={[1.7, 0.03, 3.05]}
        size={[3.5, 0.06, 2.1]}
        castShadow={false}
      />
      {[-0.4, 0.2, 0.8].map((zOff, i) => (
        <Block
          key={i}
          kind="paving"
          phase={phase}
          lighting={lighting}
          position={[-0.95, 0.04, 2.55 + zOff]}
          size={[1.05, 0.06, 0.42]}
          castShadow={false}
        />
      ))}

      {/* Back / side swimming pool + prainha */}
      <Pool
        position={[-1.4, 0.0, -3.15]}
        size={[3.6, 1.45]}
        phase={phase}
        lighting={lighting}
        hasBeachDeck
      />
      {/* Gourmet rear deck */}
      <Block
        kind="paving"
        phase={phase}
        lighting={lighting}
        position={[1.9, 0.05, -2.95]}
        size={[2.6, 0.1, 1.65]}
        castShadow={false}
      />

      {/* Ground floor structural columns */}
      <StructuralGridColumns
        coords={colCoords}
        height={1.65}
        yOffset={0.2}
        phase={phase}
        lighting={lighting}
      />

      {/* Ground floor left stone-clad volume */}
      <Block
        kind="stone"
        phase={phase}
        lighting={lighting}
        position={[-2.35, 1.02, 0.85]}
        size={[1.75, 1.65, 2.75]}
      />
      {/* Ground floor main white living / office / gourmet core */}
      <Block
        kind="stucco"
        phase={phase}
        lighting={lighting}
        position={[-0.35, 1.02, -0.55]}
        size={[4.75, 1.65, 2.95]}
      />
      {/* Ground floor right rear garage wall */}
      <Block
        kind="charcoal"
        phase={phase}
        lighting={lighting}
        position={[1.75, 1.02, 0.35]}
        size={[3.1, 1.65, 0.3]}
      />
      {/* Double-height dark pivot door */}
      <Block
        kind="darkMetal"
        phase={phase}
        lighting={lighting}
        position={[-0.95, 1.08, 1.0]}
        size={[0.72, 1.72, 0.12]}
      />
      {/* Double-height glowing glass recess */}
      <Block
        kind="interiorGlow"
        phase={phase}
        lighting={lighting}
        position={[0.1, 1.12, 0.92]}
        size={[1.15, 1.65, 0.08]}
      />
      <Block
        kind="glass"
        phase={phase}
        lighting={lighting}
        position={[0.1, 1.12, 1.02]}
        size={[1.25, 1.72, 0.06]}
      />
      {/* Rear gourmet glass slider */}
      <Block
        kind="interiorGlow"
        phase={phase}
        lighting={lighting}
        position={[0.8, 1.0, -1.98]}
        size={[2.5, 1.4, 0.08]}
      />
      <Block
        kind="glass"
        phase={phase}
        lighting={lighting}
        position={[0.8, 1.0, -2.06]}
        size={[2.6, 1.45, 0.06]}
      />

      {/* Minimalist ground-floor interior furniture (visible when exploded) */}
      <group visible={exploded || phase === "blueprint"}>
        {/* Living room sofa */}
        <Block
          kind="furniture"
          phase={phase}
          lighting={lighting}
          position={[-0.9, 0.42, -0.4]}
          size={[1.4, 0.36, 0.55]}
        />
        {/* Dining table */}
        <Block
          kind="furniture"
          phase={phase}
          lighting={lighting}
          position={[0.75, 0.44, -0.65]}
          size={[1.15, 0.32, 0.65]}
        />
        {/* Staircase steps */}
        {[0, 1, 2, 3, 4].map((s) => (
          <Block
            key={s}
            kind="furniture"
            phase={phase}
            lighting={lighting}
            position={[1.85, 0.32 + s * 0.24, -1.2 + s * 0.22]}
            size={[0.52, 0.14, 0.2]}
          />
        ))}
      </group>

      {/* Crisp white cantilevered 2-car garage slab */}
      <Block
        kind="stucco"
        phase={phase}
        lighting={lighting}
        position={[1.65, 1.82, 1.38]}
        size={[3.8, 0.28, 2.55]}
      />
      {/* Garage right side support wall */}
      <Block
        kind="charcoal"
        phase={phase}
        lighting={lighting}
        position={[3.42, 1.02, 1.38]}
        size={[0.24, 1.6, 2.35]}
      />
      <SoffitLights
        phase={phase}
        lighting={lighting}
        positions={[
          [0.65, 1.67, 1.95],
          [1.65, 1.67, 1.95],
          [2.65, 1.67, 1.95],
          [0.65, 1.67, 0.95],
          [2.65, 1.67, 0.95],
          [-0.95, 1.67, 1.55],
        ]}
      />

      {/* UPPER FLOOR (animated cutaway) */}
      <group ref={upperRef}>
        {/* Mid slab */}
        <Block
          kind="concrete"
          phase={phase}
          lighting={lighting}
          position={[-0.35, 1.88, -0.15]}
          size={[6.1, 0.22, 3.8]}
        />
        <StructuralGridColumns
          coords={colCoords.slice(0, 8)}
          height={1.45}
          yOffset={1.99}
          phase={phase}
          lighting={lighting}
        />
        {/* Upper main white & stone suite box */}
        <Block
          kind="stucco"
          phase={phase}
          lighting={lighting}
          position={[-0.25, 2.72, -0.25]}
          size={[5.6, 1.45, 3.35]}
        />
        {/* Upper-left recessed dark balcony bay */}
        <Block
          kind="charcoal"
          phase={phase}
          lighting={lighting}
          position={[-1.95, 2.72, 1.15]}
          size={[2.15, 1.38, 0.95]}
        />
        {/* Upper front glazing + warm glow */}
        <Block
          kind="interiorGlow"
          phase={phase}
          lighting={lighting}
          position={[0.35, 2.72, 1.38]}
          size={[2.8, 1.1, 0.08]}
        />
        <Block
          kind="glass"
          phase={phase}
          lighting={lighting}
          position={[0.35, 2.72, 1.47]}
          size={[2.95, 1.18, 0.06]}
        />
        {/* Signature vertical cumaru wood louver brise-soleil */}
        <WoodLouvers
          start={[0.55, 2.72, 1.56]}
          count={11}
          spacing={0.14}
          slatSize={[0.055, 1.38, 0.14]}
          phase={phase}
          lighting={lighting}
        />
        {/* Left wood accent panel */}
        <WoodLouvers
          start={[-1.4, 2.72, 1.54]}
          count={5}
          spacing={0.13}
          slatSize={[0.05, 1.38, 0.1]}
          phase={phase}
          lighting={lighting}
        />
        {/* Upper floor suite beds (visible on cutaway) */}
        <group visible={exploded || phase === "blueprint"}>
          <Block
            kind="furniture"
            phase={phase}
            lighting={lighting}
            position={[-1.7, 2.2, -0.4]}
            size={[1.05, 0.3, 1.25]}
          />
          <Block
            kind="furniture"
            phase={phase}
            lighting={lighting}
            position={[0.3, 2.2, -0.5]}
            size={[0.95, 0.3, 1.15]}
          />
          <Block
            kind="furniture"
            phase={phase}
            lighting={lighting}
            position={[1.85, 2.2, 0.0]}
            size={[1.05, 0.3, 1.25]}
          />
        </group>
      </group>

      {/* ROOF FASCIA (animated cutaway) */}
      <group ref={roofRef}>
        {/* Bold cantilevered dark charcoal fascia */}
        <Block
          kind="charcoal"
          phase={phase}
          lighting={lighting}
          position={[-0.25, 3.6, 0.18]}
          size={[6.55, 0.34, 4.55]}
        />
        {/* Warm recessed wood soffit under left cantilever */}
        <Block
          kind="wood"
          phase={phase}
          lighting={lighting}
          position={[-1.95, 3.41, 1.85]}
          size={[2.8, 0.05, 1.0]}
        />
        <SoffitLights
          phase={phase}
          lighting={lighting}
          positions={[
            [-2.75, 3.38, 1.95],
            [-1.95, 3.38, 1.95],
            [-1.15, 3.38, 1.95],
            [0.4, 3.42, 2.05],
            [1.9, 3.42, 2.05],
          ]}
        />
        {/* Concealed roof parapet inner recess */}
        <Block
          kind="concrete"
          phase={phase}
          lighting={lighting}
          position={[-0.25, 3.74, 0.18]}
          size={[6.0, 0.08, 4.0]}
        />
      </group>

      {/* Subtle landscaping */}
      <ArchitecturalTree
        position={[-4.05, 0, 1.55]}
        scale={1.08}
        phase={phase}
        lighting={lighting}
      />
      <ArchitecturalTree
        position={[-4.1, 0, -1.65]}
        scale={0.85}
        phase={phase}
        lighting={lighting}
      />
      <ArchitecturalTree
        position={[4.25, 0, -1.2]}
        scale={0.92}
        phase={phase}
        lighting={lighting}
      />
    </group>
  );
}

/**
 * 2. Casa Térrea Contemporânea — 200 m² (pórtico inclinado branco, pilar ripado, garagem ampla, piscina)
 */
function Terrea200({
  phase,
  lighting,
  exploded,
}: {
  phase: BuildPhase;
  lighting: LightingMode;
  exploded: boolean;
}) {
  const roofRef = useRef<THREE.Group>(null);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const k = 1 - Math.exp(-5.5 * dt);
    if (roofRef.current) {
      roofRef.current.position.y = THREE.MathUtils.lerp(
        roofRef.current.position.y,
        exploded ? 1.75 : 0,
        k,
      );
    }
  });

  const colCoords: [number, number][] = [
    [-3.4, -2.0],
    [-1.0, -2.0],
    [1.4, -2.0],
    [3.5, -2.0],
    [-3.4, 0.5],
    [0.0, 0.5],
    [3.5, 0.5],
    [-3.4, 2.1],
    [3.5, 2.1],
  ];

  return (
    <group position={[0, 0.18, 0]}>
      <Block
        kind="concrete"
        phase={phase}
        lighting={lighting}
        position={[0.05, 0.1, 0]}
        size={[7.4, 0.2, 4.7]}
      />
      <Block
        kind="paving"
        phase={phase}
        lighting={lighting}
        position={[-1.4, 0.03, 3.0]}
        size={[4.1, 0.06, 2.1]}
        castShadow={false}
      />
      {[0, 0.55, 1.1].map((zOff, i) => (
        <Block
          key={i}
          kind="paving"
          phase={phase}
          lighting={lighting}
          position={[1.8, 0.04, 2.4 + zOff]}
          size={[1.45, 0.06, 0.4]}
          castShadow={false}
        />
      ))}

      <Pool
        position={[1.35, 0, -3.15]}
        size={[3.5, 1.35]}
        phase={phase}
        lighting={lighting}
      />

      <StructuralGridColumns
        coords={colCoords}
        height={2.1}
        yOffset={0.2}
        phase={phase}
        lighting={lighting}
      />

      {/* Main white single-story core */}
      <Block
        kind="stucco"
        phase={phase}
        lighting={lighting}
        position={[0.15, 1.25, -0.55]}
        size={[6.8, 2.1, 3.15]}
      />
      {/* Left garage recessed wall */}
      <Block
        kind="charcoal"
        phase={phase}
        lighting={lighting}
        position={[-1.6, 1.08, 0.95]}
        size={[3.3, 1.76, 0.25]}
      />
      <Block
        kind="stucco"
        phase={phase}
        lighting={lighting}
        position={[-3.38, 1.08, 1.55]}
        size={[0.28, 1.76, 1.4]}
      />
      {/* Right recessed entrance + glass */}
      <Block
        kind="interiorGlow"
        phase={phase}
        lighting={lighting}
        position={[1.55, 1.2, 0.98]}
        size={[2.6, 1.85, 0.08]}
      />
      <Block
        kind="glass"
        phase={phase}
        lighting={lighting}
        position={[1.55, 1.2, 1.06]}
        size={[2.7, 1.9, 0.06]}
      />
      {/* Signature vertical slatted wood accent pillar */}
      <WoodLouvers
        start={[0.55, 1.52, 1.24]}
        count={7}
        spacing={0.12}
        slatSize={[0.055, 2.65, 0.28]}
        phase={phase}
        lighting={lighting}
      />
      {/* Tall dark pivot door */}
      <Block
        kind="darkMetal"
        phase={phase}
        lighting={lighting}
        position={[1.85, 1.15, 1.12]}
        size={[0.78, 1.9, 0.1]}
      />
      {/* Right light-stone side volume */}
      <Block
        kind="stone"
        phase={phase}
        lighting={lighting}
        position={[3.2, 1.12, 1.2]}
        size={[0.92, 1.84, 1.35]}
      />

      {/* Horizontal white lower garage canopy */}
      <Block
        kind="stucco"
        phase={phase}
        lighting={lighting}
        position={[-0.65, 2.02, 1.65]}
        size={[5.8, 0.26, 2.0]}
      />
      <SoffitLights
        phase={phase}
        lighting={lighting}
        positions={[
          [-2.6, 1.88, 2.1],
          [-1.5, 1.88, 2.1],
          [-0.4, 1.88, 2.1],
          [0.9, 1.88, 2.1],
          [1.85, 1.88, 2.1],
        ]}
      />

      {/* Interior rooms visible on cutaway */}
      <group visible={exploded || phase === "blueprint"}>
        <Block
          kind="furniture"
          phase={phase}
          lighting={lighting}
          position={[-2.1, 0.42, -0.7]}
          size={[1.15, 0.32, 1.25]}
        />
        <Block
          kind="furniture"
          phase={phase}
          lighting={lighting}
          position={[-0.5, 0.42, -1.0]}
          size={[0.95, 0.32, 1.1]}
        />
        <Block
          kind="furniture"
          phase={phase}
          lighting={lighting}
          position={[1.3, 0.44, -0.5]}
          size={[1.45, 0.34, 0.65]}
        />
        <Block
          kind="furniture"
          phase={phase}
          lighting={lighting}
          position={[2.75, 0.42, -0.75]}
          size={[1.05, 0.32, 1.2]}
        />
      </group>

      {/* BOLD ANGLED TRAPEZOIDAL ROOF FRAME */}
      <group ref={roofRef}>
        {/* Top wide crisp white roof slab */}
        <Block
          kind="stucco"
          phase={phase}
          lighting={lighting}
          position={[0.05, 2.98, -0.05]}
          size={[7.7, 0.28, 4.9]}
        />
        {/* Left angled dramatic wing */}
        <Block
          kind="stucco"
          phase={phase}
          lighting={lighting}
          position={[-3.52, 2.48, 0.95]}
          size={[0.28, 1.15, 2.9]}
          rotation={[0, 0, 0.28]}
        />
        {/* Right angled dramatic wing */}
        <Block
          kind="stucco"
          phase={phase}
          lighting={lighting}
          position={[3.62, 2.48, 0.95]}
          size={[0.28, 1.15, 2.9]}
          rotation={[0, 0, -0.28]}
        />
        {/* Inner high ceiling recessed charcoal soffit */}
        <Block
          kind="concrete"
          phase={phase}
          lighting={lighting}
          position={[0.05, 2.82, 1.55]}
          size={[6.4, 0.06, 1.3]}
        />
      </group>

      <ArchitecturalTree
        position={[4.35, 0, 1.65]}
        scale={1.0}
        phase={phase}
        lighting={lighting}
      />
      <ArchitecturalTree
        position={[-4.3, 0, -1.4]}
        scale={0.88}
        phase={phase}
        lighting={lighting}
      />
    </group>
  );
}

/**
 * 3. Casa Térrea Padrão Ouro — 100 m² (torre vertical de pedra com pé-direito duplo + garagem branca limpa)
 */
function Ouro100({
  phase,
  lighting,
  exploded,
}: {
  phase: BuildPhase;
  lighting: LightingMode;
  exploded: boolean;
}) {
  const roofRef = useRef<THREE.Group>(null);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const k = 1 - Math.exp(-5.5 * dt);
    if (roofRef.current) {
      roofRef.current.position.y = THREE.MathUtils.lerp(
        roofRef.current.position.y,
        exploded ? 1.7 : 0,
        k,
      );
    }
  });

  const colCoords: [number, number][] = [
    [-2.7, -1.6],
    [-0.4, -1.6],
    [2.5, -1.6],
    [-2.7, 1.1],
    [-0.4, 1.1],
    [2.5, 1.1],
    [2.5, 2.3],
  ];

  return (
    <group position={[0, 0.18, 0]}>
      <Block
        kind="concrete"
        phase={phase}
        lighting={lighting}
        position={[-0.05, 0.1, 0.1]}
        size={[6.0, 0.2, 4.1]}
      />
      <Block
        kind="paving"
        phase={phase}
        lighting={lighting}
        position={[1.25, 0.03, 2.95]}
        size={[3.1, 0.06, 2.0]}
        castShadow={false}
      />
      {[0, 0.5, 1.0].map((zOff, i) => (
        <Block
          key={i}
          kind="paving"
          phase={phase}
          lighting={lighting}
          position={[-1.45, 0.04, 2.2 + zOff]}
          size={[1.2, 0.06, 0.36]}
          castShadow={false}
        />
      ))}

      <StructuralGridColumns
        coords={colCoords}
        height={2.15}
        yOffset={0.2}
        phase={phase}
        lighting={lighting}
      />

      {/* Tall vertical left double-height stone tower */}
      <Block
        kind="stone"
        phase={phase}
        lighting={lighting}
        position={[-1.45, 1.55, 0.25]}
        size={[2.25, 2.7, 3.0]}
      />
      {/* Tall vertical dark-framed double-height window */}
      <Block
        kind="interiorGlow"
        phase={phase}
        lighting={lighting}
        position={[-2.15, 1.55, 1.72]}
        size={[0.62, 2.25, 0.08]}
      />
      <Block
        kind="glass"
        phase={phase}
        lighting={lighting}
        position={[-2.15, 1.55, 1.79]}
        size={[0.7, 2.32, 0.06]}
      />
      <Block
        kind="darkMetal"
        phase={phase}
        lighting={lighting}
        position={[-2.15, 1.55, 1.82]}
        size={[0.74, 0.06, 0.05]}
      />
      {/* Pivot front door next to stone tower */}
      <Block
        kind="darkMetal"
        phase={phase}
        lighting={lighting}
        position={[-0.85, 1.05, 1.77]}
        size={[0.58, 1.7, 0.08]}
      />

      {/* Right clean white residential & carport body */}
      <Block
        kind="stucco"
        phase={phase}
        lighting={lighting}
        position={[1.15, 1.08, -0.45]}
        size={[3.15, 1.76, 2.45]}
      />
      {/* Carport right wall */}
      <Block
        kind="stucco"
        phase={phase}
        lighting={lighting}
        position={[2.58, 1.08, 1.35]}
        size={[0.26, 1.76, 1.75]}
      />
      {/* Carport crisp white flat slab */}
      <Block
        kind="stucco"
        phase={phase}
        lighting={lighting}
        position={[1.22, 1.92, 1.55]}
        size={[3.15, 0.34, 2.15]}
      />
      <SoffitLights
        phase={phase}
        lighting={lighting}
        positions={[
          [0.35, 1.74, 2.05],
          [1.25, 1.74, 2.05],
          [2.1, 1.74, 2.05],
        ]}
      />

      {/* Interior blocks on cutaway */}
      <group visible={exploded || phase === "blueprint"}>
        <Block
          kind="furniture"
          phase={phase}
          lighting={lighting}
          position={[-1.4, 0.42, 0.3]}
          size={[1.25, 0.34, 0.58]}
        />
        <Block
          kind="furniture"
          phase={phase}
          lighting={lighting}
          position={[-1.4, 0.44, -0.75]}
          size={[0.95, 0.3, 0.55]}
        />
        <Block
          kind="furniture"
          phase={phase}
          lighting={lighting}
          position={[0.6, 0.42, -0.7]}
          size={[0.9, 0.3, 1.1]}
        />
        <Block
          kind="furniture"
          phase={phase}
          lighting={lighting}
          position={[1.85, 0.42, -0.7]}
          size={[0.95, 0.3, 1.15]}
        />
      </group>

      {/* Roof fascia (animated cutaway) */}
      <group ref={roofRef}>
        {/* Dark charcoal top cap on double-height stone tower */}
        <Block
          kind="charcoal"
          phase={phase}
          lighting={lighting}
          position={[-1.45, 3.04, 0.32]}
          size={[2.65, 0.28, 3.35]}
        />
        {/* Clean white upper roof over right bedrooms */}
        <Block
          kind="stucco"
          phase={phase}
          lighting={lighting}
          position={[1.15, 2.08, -0.45]}
          size={[3.35, 0.24, 2.65]}
        />
        <SoffitLights
          phase={phase}
          lighting={lighting}
          positions={[
            [-2.1, 2.89, 1.84],
            [-0.95, 2.89, 1.84],
          ]}
        />
      </group>

      <ArchitecturalTree
        position={[-3.35, 0, 0.9]}
        scale={0.96}
        phase={phase}
        lighting={lighting}
      />
      <ArchitecturalTree
        position={[3.45, 0, -1.0]}
        scale={0.86}
        phase={phase}
        lighting={lighting}
      />
    </group>
  );
}

/**
 * Architectural plinth with lot lawn, subtle blueprint coordinate ticks, and recessed bevel.
 */
function ArchitecturalPlinth({
  phase,
  lighting,
}: {
  phase: BuildPhase;
  lighting: LightingMode;
}) {
  const isBlueprint = phase === "blueprint";
  const isTwilight = lighting === "twilight";

  return (
    <group>
      {/* Main dark architectural base slab */}
      <mesh position={[0, -0.14, 0]} receiveShadow>
        <boxGeometry args={[10.2, 0.32, 8.6]} />
        <meshStandardMaterial
          color={isBlueprint ? "#081c3a" : isTwilight ? "#121f33" : "#cfc9bf"}
          roughness={0.78}
          metalness={isBlueprint ? 0.1 : 0.15}
        />
        {isBlueprint ? <Edges color="#3b93e8" /> : null}
      </mesh>
      {/* Subtle amber/cobalt rim strip */}
      <mesh position={[0, 0.025, 0]}>
        <boxGeometry args={[10.24, 0.03, 8.64]} />
        <meshStandardMaterial
          color={isBlueprint ? "#3b93e8" : "#d97f12"}
          emissive={isBlueprint ? "#3b93e8" : "#d97f12"}
          emissiveIntensity={isBlueprint ? 0.6 : isTwilight ? 0.45 : 0.1}
          roughness={0.35}
          metalness={0.5}
        />
      </mesh>
      {/* Lot lawn surface */}
      <mesh position={[0, 0.11, 0]} receiveShadow>
        <boxGeometry args={[9.55, 0.14, 7.95]} />
        <meshStandardMaterial
          color={
            isBlueprint
              ? "#0a2247"
              : phase === "structure"
                ? "#a89882"
                : isTwilight
                  ? "#233a2c"
                  : "#5a805f"
          }
          roughness={0.95}
          metalness={0.0}
          transparent={isBlueprint}
          opacity={isBlueprint ? 0.6 : 1}
        />
        {isBlueprint ? <Edges color="#52a8ff" /> : null}
      </mesh>
      {/* Subtle blueprint grid on lot when in blueprint mode */}
      {isBlueprint ? (
        <gridHelper
          args={[10, 20, "#52a8ff", "#1e5ca8"]}
          position={[0, 0.19, 0]}
        />
      ) : null}
    </group>
  );
}

export function ArchitecturalHouse({
  model,
  phase,
  lighting,
  exploded,
  autoRotateSpeed = 0.12,
  reducedMotion = false,
}: {
  model: HouseModelKey;
  phase: BuildPhase;
  lighting: LightingMode;
  exploded: boolean;
  autoRotateSpeed?: number;
  reducedMotion?: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const scaleRef = useRef(0.92);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (!rootRef.current) return;
    if (!reducedMotion && autoRotateSpeed > 0) {
      rootRef.current.rotation.y += dt * autoRotateSpeed;
    }
    scaleRef.current = THREE.MathUtils.lerp(
      scaleRef.current,
      1,
      1 - Math.exp(-6 * dt),
    );
    rootRef.current.scale.setScalar(scaleRef.current);
  });

  return (
    <group ref={rootRef} position={[0, -1.05, 0]} rotation={[0, -0.62, 0]}>
      <ArchitecturalPlinth phase={phase} lighting={lighting} />
      {model === "diamante-250" ? (
        <Diamante250 phase={phase} lighting={lighting} exploded={exploded} />
      ) : model === "terrea-200" ? (
        <Terrea200 phase={phase} lighting={lighting} exploded={exploded} />
      ) : (
        <Ouro100 phase={phase} lighting={lighting} exploded={exploded} />
      )}
    </group>
  );
}
