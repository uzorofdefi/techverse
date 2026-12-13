
"use client";

import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars, Text, Billboard } from "@react-three/drei";
import { ExternalLink, GitCommit, Star } from "lucide-react";
import * as THREE from "three";

export interface Repository {
  repository: {
    name: string;
    nameWithOwner: string;
    description: string | null;
    url: string;
    stargazerCount: number;
    primaryLanguage: {
      name: string;
      color: string | null;
    } | null;
  };
  contributions: {
    totalCount: number;
  };
}

interface PlanetProps {
  item: Repository;
  index: number;
  total: number;
  selected: boolean;
  onSelect: () => void;
}

function RepositoryPlanet({
  item,
  index,
  total,
  selected,
  onSelect,
}: PlanetProps) {
  const mesh = useRef<THREE.Mesh>(null);

  const orbit = 3 + index * 1.1;
  const angle = (index / total) * Math.PI * 2;

  const radius = Math.min(
    1.1,
    0.3 + Math.log1p(item.contributions.totalCount) * 0.15
  );

  const color =
    item.repository.primaryLanguage?.color || "#8b5cf6";

  useFrame((state, delta) => {
    if (!mesh.current) return;

    const time =
      state.clock.elapsedTime * (0.12 / (index + 1));

    mesh.current.position.x =
      Math.cos(angle + time) * orbit;

    mesh.current.position.z =
      Math.sin(angle + time) * orbit;

    mesh.current.rotation.y += delta * 0.3;
  });

  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[orbit - 0.012, orbit + 0.012, 128]} />
        <meshBasicMaterial
          color="#706090"
          transparent
          opacity={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh
        ref={mesh}
        position={[
          Math.cos(angle) * orbit,
          0,
          Math.sin(angle) * orbit,
        ]}
        onClick={(event) => {
          event.stopPropagation();
          onSelect();
        }}
        scale={selected ? 1.25 : 1}
      >
        <sphereGeometry args={[radius, 48, 48]} />

        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={selected ? 0.8 : 0.2}
          roughness={0.45}
          metalness={0.35}
        />

       <Billboard position={[0, radius + 0.35, 0]}>
  <Text
    fontSize={0.22}
    color="#ffffff"
    anchorX="center"
    anchorY="middle"
    outlineWidth={0.015}
    outlineColor="#090716"
    onClick={(event) => {
      event.stopPropagation();
      onSelect();
    }}
  >
    {item.repository.name}
  </Text>
</Billboard> 
      </mesh>
    </>
  );
}

export default function RepositoryUniverse({
  repositories,
}: {
  repositories: Repository[];
}) {
  const [selected, setSelected] =
    useState<Repository | null>(null);

  const visible = [...repositories]
    .sort(
      (a, b) =>
        b.contributions.totalCount -
        a.contributions.totalCount
    )
    .slice(0, 12);

  if (!visible.length) {
    return (
      <p className="py-10 text-slate-400">
        No repository activity was recorded for this year.
      </p>
    );
  }

  const cameraDistance = Math.max(
    15,
    visible.length * 2.5
  );

  return (
    <div className="w-full">

      <div className="relative h-100 overflow-hidden rounded-3xl border border-white/10 bg-black/20 md:h-125">

        <Canvas
          camera={{
            position: [
              0,
              cameraDistance * 0.8,
              cameraDistance,
            ],
            fov: 50,
          }}
          dpr={[1, 1.5]}
        >
          <ambientLight intensity={0.8} />

          <pointLight
            position={[0, 2, 0]}
            intensity={120}
            color="#c4b5fd"
          />

          <Stars
            radius={80}
            depth={50}
            count={1200}
            factor={3}
            fade
          />

          <mesh>
            <sphereGeometry args={[1.4, 64, 64]} />
            <meshStandardMaterial
              color="#a78bfa"
              emissive="#7c3aed"
              emissiveIntensity={2}
            />
          </mesh>

          {visible.map((item, index) => (
            <RepositoryPlanet
              key={item.repository.nameWithOwner}
              item={item}
              index={index}
              total={visible.length}
              selected={
                selected?.repository.nameWithOwner ===
                item.repository.nameWithOwner
              }
              onSelect={() => setSelected(item)}
            />
          ))}

          <OrbitControls
            enablePan={false}
            minDistance={5}
            maxDistance={cameraDistance * 2}
            autoRotate={!selected}
            autoRotateSpeed={0.35}
          />
        </Canvas>

        <div className="pointer-events-none absolute left-4 top-4 text-left">
          <p className="text-xs tracking-widest text-violet-300">
            YOUR PROJECT UNIVERSE
          </p>
          <p className="mt-2 text-sm text-slate-400">
            {visible.length} repository planets
          </p>
        </div>

        <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-xs text-slate-400">
          Drag to rotate · Scroll to zoom · Select a planet
        </p>
      </div>

      {selected && (
        <div className="mt-4 rounded-2xl border border-violet-400/20 bg-violet-500/5 p-6 text-left">

          <div className="flex items-center justify-between gap-4">
            <h3 className="text-2xl font-bold text-white">
              {selected.repository.name}
            </h3>

            <a
              href={selected.repository.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-violet-300"
              aria-label="Open repository on GitHub"
            >
              <ExternalLink size={20} />
            </a>
          </div>

          <p className="mt-3 text-sm text-slate-400">
            {selected.repository.description ||
              "No repository description provided."}
          </p>

          <div className="mt-5 flex flex-wrap gap-5 text-sm">

            <span className="flex items-center gap-2">
              <GitCommit size={16} />
              {selected.contributions.totalCount} commits
            </span>

            <span className="flex items-center gap-2">
              <Star size={16} />
              {selected.repository.stargazerCount} current stars
            </span>

            <span className="flex items-center gap-2">
              <span
                className="h-3 w-3 rounded-full"
                style={{
                  background:
                    selected.repository.primaryLanguage?.color ||
                    "#8b5cf6",
                }}
              />

              {selected.repository.primaryLanguage?.name ||
                "Unknown language"}
            </span>

          </div>
        </div>
      )}

      {repositories.length > 12 && (
        <p className="mt-3 text-xs text-slate-500">
          Showing the 12 repositories with the most recorded commits.
        </p>
      )}

    </div>
  );
}
