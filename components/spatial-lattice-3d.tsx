'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function NeuralLatticeMesh({ isDark }: { isDark: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const pointsRef = useRef<THREE.Points>(null);

  const particlePositions = useMemo(() => {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Deterministic Fibonacci-sphere distribution for balanced architectural cloud
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = 1.95 + (i % 5) * 0.14;
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    return positions;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (groupRef.current) {
      const targetRotY = state.pointer.x * 0.55;
      const targetRotX = -state.pointer.y * 0.4;
      groupRef.current.rotation.y += (targetRotY - groupRef.current.rotation.y) * 2.2 * dt + dt * 0.18;
      groupRef.current.rotation.x += (targetRotX - groupRef.current.rotation.x) * 2.2 * dt;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += dt * 0.24;
    }
    if (pointsRef.current) {
      pointsRef.current.rotation.y -= dt * 0.09;
    }
  });

  const primaryColor = isDark ? '#38BDF8' : '#2563EB';
  const secondaryColor = isDark ? '#8B5CF6' : '#7C3AED';
  const coreColor = isDark ? '#22D3EE' : '#0891B2';

  return (
    <group ref={groupRef}>
      {/* Inner faceted geodesic core */}
      <mesh>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshBasicMaterial
          color={primaryColor}
          wireframe
          transparent
          opacity={isDark ? 0.55 : 0.42}
        />
      </mesh>

      {/* Luminous inner core octahedron */}
      <mesh rotation={[0.4, 0.6, 0]}>
        <octahedronGeometry args={[0.46, 0]} />
        <meshBasicMaterial
          color={coreColor}
          wireframe
          transparent
          opacity={isDark ? 0.8 : 0.65}
        />
      </mesh>

      {/* Diagonal violet orbital hairline ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2.6, 0.35, 0]}>
        <torusGeometry args={[1.62, 0.014, 12, 72]} />
        <meshBasicMaterial
          color={secondaryColor}
          transparent
          opacity={isDark ? 0.72 : 0.55}
        />
      </mesh>

      {/* Counter-angled secondary subtle ring */}
      <mesh rotation={[Math.PI / 3.2, -0.55, 0.4]}>
        <torusGeometry args={[1.85, 0.009, 10, 64]} />
        <meshBasicMaterial
          color={primaryColor}
          transparent
          opacity={isDark ? 0.38 : 0.28}
        />
      </mesh>

      {/* Orbital Fibonacci particle cloud */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particlePositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color={coreColor}
          size={0.048}
          transparent
          opacity={isDark ? 0.82 : 0.65}
          sizeAttenuation
        />
      </points>
    </group>
  );
}

export default function SpatialLattice3D() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [isDark, setIsDark] = useState(true);
  const [supported, setSupported] = useState(true);
  const [active, setActive] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
    const obs = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    let inView = false;
    const syncActive = () => setActive(inView && !document.hidden);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
        syncActive();
      },
      { threshold: 0.05 }
    );
    if (wrapRef.current) io.observe(wrapRef.current);

    document.addEventListener('visibilitychange', syncActive);
    return () => {
      obs.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', syncActive);
    };
  }, []);

  if (!supported) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-28 h-28 rounded-full border border-accent/40 bg-accent/5" />
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      data-cursor="3D"
      className="w-full h-full min-h-[240px] relative select-none"
      aria-hidden="true"
    >
      <Canvas
        frameloop={active ? 'always' : 'demand'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 4.9], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setSupported(false);
          });
        }}
      >
        <NeuralLatticeMesh isDark={isDark} />
      </Canvas>
    </div>
  );
}
