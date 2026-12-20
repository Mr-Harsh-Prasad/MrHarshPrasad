'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface SakuraFieldProps {
  count?: number;
  reducedMotion?: boolean;
  pointerRef?: React.MutableRefObject<{ x: number; y: number }>;
  /** Vertical span the petals fall through (world units). */
  height?: number;
}

/* Deterministic pseudo-random so the field looks identical on every mount. */
function makeRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

/** Soft, feathered petal sprite — the fake depth-of-field lives in the alpha. */
function createPetalTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const gradient = ctx.createRadialGradient(size / 2, size * 0.45, 2, size / 2, size / 2, size * 0.52);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.5, 'rgba(255,255,255,0.92)');
    gradient.addColorStop(0.82, 'rgba(255,255,255,0.42)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(size / 2, size * 0.04);
    ctx.bezierCurveTo(size * 0.99, size * 0.2, size * 0.9, size * 0.88, size / 2, size * 0.98);
    ctx.bezierCurveTo(size * 0.1, size * 0.88, size * 0.01, size * 0.2, size / 2, size * 0.04);
    ctx.closePath();
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

interface PetalSeed {
  x: number;
  y: number;
  z: number;
  speed: number;
  swayAmp: number;
  swaySpeed: number;
  spinX: number;
  spinY: number;
  scale: number;
  phase: number;
}

/**
 * SakuraField — instanced 3D cherry blossom petals.
 *
 * A single InstancedMesh (one draw call) carries every petal; matrices are
 * updated on the CPU (cheap at ~48 instances). Depth of field is simulated by
 * the feathered sprite alpha plus the natural perspective falloff of z depth.
 */
export default function SakuraField({
  count = 46,
  reducedMotion = false,
  pointerRef,
  height = 8.6,
}: SakuraFieldProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const texture = useMemo(() => createPetalTexture(), []);

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(0.2, 0.28, 3, 4);
    const position = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const y = position.getY(i);
      position.setZ(i, -Math.pow(x * 2.4, 2) * 0.09 + Math.abs(y) * 0.015);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.NormalBlending,
        toneMapped: false,
      }),
    [texture]
  );

  const seeds = useMemo<PetalSeed[]>(() => {
    const random = makeRandom(1337 + count);
    return Array.from({ length: count }, () => {
      const depth = random();
      return {
        x: (random() - 0.5) * 9.4,
        y: (random() - 0.4) * height,
        z: -3 + depth * 5.6,
        speed: 0.28 + random() * 0.5,
        swayAmp: 0.25 + random() * 0.85,
        swaySpeed: 0.35 + random() * 0.75,
        spinX: 0.3 + random() * 0.9,
        spinY: 0.2 + random() * 0.7,
        scale: 0.55 + depth * 1.5,
        phase: random() * Math.PI * 2,
      };
    });
  }, [count, height]);

  // Per-instance tint: blush → petal pink → a few near-white highlights.
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const palette = ['#fbcfe8', '#f9a8d4', '#f472b6', '#fbcfe8', '#ffe4ef'].map(
      (hex) => new THREE.Color(hex)
    );
    seeds.forEach((_, index) => {
      mesh.setColorAt(index, palette[index % palette.length]);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [seeds]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
      texture.dispose();
    };
  }, [geometry, material, texture]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dt = Math.min(delta, 0.05);
    const time = state.clock.elapsedTime;
    const px = pointerRef?.current.x ?? 0;

    seeds.forEach((seed, index) => {
      if (!reducedMotion) {
        seed.y -= seed.speed * dt;
        if (seed.y < -height * 0.62) {
          seed.y = height * 0.58 + Math.random() * 1.2;
          seed.x = (Math.random() - 0.5) * 9.4;
          seed.z = -3 + Math.random() * 5.6;
        }
      }

      const sway = Math.sin(time * seed.swaySpeed + seed.phase) * seed.swayAmp;
      const parallax = px * (0.28 + (seed.z + 3) * 0.06);

      dummy.position.set(seed.x + sway + parallax, seed.y, seed.z);
      dummy.rotation.set(
        time * seed.spinX + seed.phase,
        time * seed.spinY + seed.phase * 0.6,
        Math.sin(time * seed.swaySpeed * 0.8 + seed.phase) * 0.85
      );
      dummy.scale.setScalar(seed.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });

    mesh.instanceMatrix.needsUpdate = true;

    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        px * 0.12,
        1 - Math.exp(-2.4 * dt)
      );
    }
  });

  return (
    <group ref={groupRef}>
      <instancedMesh
        ref={meshRef}
        args={[geometry, material, seeds.length]}
        frustumCulled={false}
      />
    </group>
  );
}
