'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function ConstellationFieldMesh({
  accentHex,
  isDark,
}: {
  accentHex: string;
  isDark: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const wireMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const pointsMatRef = useRef<THREE.PointsMaterial>(null);
  const targetColor = useMemo(() => new THREE.Color(accentHex), [accentHex]);
  const scratchColor = useMemo(() => new THREE.Color(accentHex), []);

  useEffect(() => {
    targetColor.set(accentHex);
  }, [accentHex, targetColor]);

  const pointsGeo = useMemo(() => {
    const count = 46;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1.9 + (i % 4) * 0.16;
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (groupRef.current) {
      const ty = state.pointer.x * 0.38;
      const tx = -state.pointer.y * 0.28;
      groupRef.current.rotation.y += (ty - groupRef.current.rotation.y) * 2.0 * dt + dt * 0.11;
      groupRef.current.rotation.x += (tx - groupRef.current.rotation.x) * 2.0 * dt;
    }

    scratchColor.copy(wireMatRef.current?.color ?? targetColor).lerp(targetColor, Math.min(1, dt * 4));
    if (wireMatRef.current) wireMatRef.current.color.copy(scratchColor);
    if (ringMatRef.current) ringMatRef.current.color.copy(scratchColor);
    if (pointsMatRef.current) pointsMatRef.current.color.copy(scratchColor);
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <icosahedronGeometry args={[1.38, 1]} />
        <meshBasicMaterial
          ref={wireMatRef}
          color={accentHex}
          wireframe
          transparent
          opacity={isDark ? 0.16 : 0.12}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2.4, 0.25, 0]}>
        <torusGeometry args={[1.82, 0.008, 8, 64]} />
        <meshBasicMaterial
          ref={ringMatRef}
          color={accentHex}
          transparent
          opacity={isDark ? 0.28 : 0.2}
        />
      </mesh>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[pointsGeo, 3]} />
        </bufferGeometry>
        <pointsMaterial
          ref={pointsMatRef}
          color={accentHex}
          size={0.04}
          transparent
          opacity={isDark ? 0.48 : 0.34}
          sizeAttenuation
        />
      </points>
    </group>
  );
}

export default function HeroConstellation3D({
  accentHex,
  active,
}: {
  accentHex: string;
  active: boolean;
}) {
  const [isDark, setIsDark] = useState(true);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
    const obs = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => obs.disconnect();
  }, []);

  if (!supported) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -m-8 opacity-90"
    >
      <Canvas
        frameloop={active ? 'always' : 'demand'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 4.8], fov: 44 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setSupported(false);
          });
        }}
      >
        <ConstellationFieldMesh accentHex={accentHex} isDark={isDark} />
      </Canvas>
    </div>
  );
}
