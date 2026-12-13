
"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Stars } from "@react-three/drei";
import * as THREE from "three";

function PlanetMesh() {
  const planet = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (planet.current) {
      planet.current.rotation.y += delta * 0.18;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
      <mesh ref={planet}>
        <sphereGeometry args={[1.35, 64, 64]} />

        <meshStandardMaterial
          color="#7950f2"
          roughness={0.35}
          metalness={0.55}
          emissive="#29145c"
          emissiveIntensity={0.4}
        />
      </mesh>

      <mesh rotation={[Math.PI / 2.5, 0.3, 0.2]}>
        <torusGeometry args={[2, 0.012, 16, 128]} />
        <meshBasicMaterial color="#a78bfa" />
      </mesh>

      <mesh rotation={[Math.PI / 2.5, 0.3, 0.2]}>
        <torusGeometry args={[2.3, 0.006, 16, 128]} />
        <meshBasicMaterial
          color="#6366f1"
          transparent
          opacity={0.5}
        />
      </mesh>
    </Float>
  );
}

export default function Planet() {
  return (
    <div className="h-80 w-full md:h-105">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 45 }}
        dpr={[1, 1.5]}
      >
        <ambientLight intensity={0.5} />

        <pointLight
          position={[4, 3, 5]}
          intensity={35}
          color="#c4b5fd"
        />

        <pointLight
          position={[-4, -2, -3]}
          intensity={20}
          color="#4338ca"
        />

        <Stars
          radius={50}
          depth={30}
          count={600}
          factor={2}
          saturation={0}
          fade
          speed={0.5}
        />

        <PlanetMesh />
      </Canvas>
    </div>
  );
}
