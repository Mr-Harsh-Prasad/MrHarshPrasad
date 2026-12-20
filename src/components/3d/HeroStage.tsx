'use client';

/**
 * HeroStage — "SCAN PORTRAIT"
 *
 * A volumetric point-cloud portrait: ~20k particles settle onto the surface of a
 * human head-and-shoulders, lit from behind by a volumetric beam and floating
 * above a perspective floor. The solid shell stays almost black so the points
 * read like a live scan.
 *
 * The `.glb` mount is deliberately isolated: `modelUrl` comes from the admin
 * (`heroCenterpieceUrl`). If it resolves, the loaded model replaces the scan
 * portrait inside the same stage, with the same lights, floor and petals.
 * Any failure silently falls back to the portrait.
 */

import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import SakuraField from '@/components/3d/SakuraField';

export interface StagePointer {
  x: number;
  y: number;
}

interface HeroStageProps {
  pointerRef?: React.MutableRefObject<StagePointer>;
  accentColor?: string;
  secondaryColor?: string;
  reducedMotion?: boolean;
  /** Optional .glb mount — the admin's hero centerpiece. */
  modelUrl?: string;
  className?: string;
}

/* ───────────────────────────── utilities ───────────────────────────── */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Part {
  geometry: THREE.BufferGeometry;
  matrix: THREE.Matrix4;
}

function compose(position: [number, number, number], scale: [number, number, number] = [1, 1, 1], rotation: [number, number, number] = [0, 0, 0]) {
  return new THREE.Matrix4().compose(
    new THREE.Vector3(...position),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)),
    new THREE.Vector3(...scale)
  );
}

/* ─────────────────────── the portrait’s geometry ────────────────────── */

/**
 * Head-and-shoulders assembly. Profile, proportions and hair masses are rebuilt
 * from scratch for this concept; the parts are used twice — once as a dark
 * physical shell, once as a surface to sample particles from.
 */
function buildPortraitParts(): Part[] {
  const parts: Part[] = [];
  const push = (geometry: THREE.BufferGeometry, matrix: THREE.Matrix4) => parts.push({ geometry, matrix });

  const shoulderProfile: [number, number][] = [
    [0.26, -0.3],
    [0.42, -0.34],
    [0.62, -0.38],
    [0.82, -0.42],
    [0.98, -0.46],
    [1.08, -0.54],
    [1.12, -0.72],
    [1.06, -0.9],
    [0.92, -1.08],
    [0.78, -1.22],
    [0.66, -1.3],
  ];

  push(
    new THREE.LatheGeometry(
      shoulderProfile.map(([radius, y]) => new THREE.Vector2(radius, y)),
      110
    ),
    compose([0, 0, 0], [1, 1, 0.72])
  );

  push(new THREE.CylinderGeometry(0.19, 0.245, 0.52, 40), compose([0, 0.0, 0]));

  /* head */
  push(new THREE.SphereGeometry(0.42, 64, 48), compose([0, 0.62, 0], [0.86, 1, 0.9]));
  push(new THREE.SphereGeometry(0.28, 48, 36), compose([0, 0.45, 0.02], [0.82, 0.64, 0.86])); // jaw
  push(new THREE.SphereGeometry(0.1, 24, 18), compose([0, 0.33, 0.16], [1, 0.82, 0.9])); // chin
  push(new THREE.SphereGeometry(0.05, 20, 14), compose([0, 0.79, 0.34], [3.2, 0.62, 1.4])); // brow
  push(new THREE.ConeGeometry(0.048, 0.14, 24), compose([0, 0.67, 0.38], [1, 1, 0.85], [Math.PI / 2, 0, 0]));
  push(new THREE.SphereGeometry(0.052, 20, 16), compose([0, 0.64, 0.43], [1, 0.9, 0.85])); // nose tip
  push(new THREE.SphereGeometry(0.048, 20, 16), compose([0, 0.55, 0.36], [1.2, 0.34, 0.34])); // lips
  push(new THREE.SphereGeometry(0.085, 20, 16), compose([-0.36, 0.62, 0], [0.5, 1, 0.55])); // ears
  push(new THREE.SphereGeometry(0.085, 20, 16), compose([0.36, 0.62, 0], [0.5, 1, 0.55]));

  /* hair — crown cap + back mass + fringe lobes */
  push(
    new THREE.SphereGeometry(0.445, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.36),
    compose([0, 0.655, -0.02], [0.99, 1.05, 1.02], [-0.06, 0.06, 0])
  );
  push(new THREE.SphereGeometry(0.2, 24, 18), compose([0, 0.62, -0.2], [1.6, 1.35, 1.2]));
  push(new THREE.SphereGeometry(0.2, 24, 18), compose([-0.3, 0.72, 0.12], [0.5, 0.4, 0.45], [0.2, 0.2, 0.3]));
  push(new THREE.SphereGeometry(0.2, 24, 18), compose([0.28, 0.73, 0.1], [0.46, 0.38, 0.42], [-0.2, -0.2, -0.3]));
  push(new THREE.SphereGeometry(0.2, 24, 18), compose([-0.02, 0.76, 0.24], [0.6, 0.32, 0.4], [0.3, 0, 0]));

  return parts;
}

/** Area-weighted surface sampling → one Float32Array of target positions. */
function sampleSurface(parts: Part[], count: number, seed = 91): Float32Array {
  const random = mulberry32(seed);
  const triangles: { a: THREE.Vector3; b: THREE.Vector3; c: THREE.Vector3; area: number }[] = [];

  for (const part of parts) {
    const geometry = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry;
    const position = geometry.attributes.position as THREE.BufferAttribute;

    for (let i = 0; i < position.count; i += 3) {
      const a = new THREE.Vector3().fromBufferAttribute(position, i).applyMatrix4(part.matrix);
      const b = new THREE.Vector3().fromBufferAttribute(position, i + 1).applyMatrix4(part.matrix);
      const c = new THREE.Vector3().fromBufferAttribute(position, i + 2).applyMatrix4(part.matrix);
      const area = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).length() * 0.5;
      if (area > 1e-7) triangles.push({ a, b, c, area });
    }

    if (geometry !== part.geometry) geometry.dispose();
  }

  const totalArea = triangles.reduce((sum, t) => sum + t.area, 0) || 1;
  const cumulative = new Float32Array(triangles.length);
  let running = 0;
  triangles.forEach((t, i) => {
    running += t.area / totalArea;
    cumulative[i] = running;
  });

  const out = new Float32Array(count * 3);
  const target = new THREE.Vector3();

  for (let i = 0; i < count; i++) {
    const pickValue = random();
    let lo = 0;
    let hi = cumulative.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cumulative[mid] < pickValue) lo = mid + 1;
      else hi = mid;
    }
    const tri = triangles[lo];
    let u = random();
    let v = random();
    if (u + v > 1) {
      u = 1 - u;
      v = 1 - v;
    }
    target
      .copy(tri.a)
      .addScaledVector(new THREE.Vector3().subVectors(tri.b, tri.a), u)
      .addScaledVector(new THREE.Vector3().subVectors(tri.c, tri.a), v);

    out[i * 3] = target.x;
    out[i * 3 + 1] = target.y;
    out[i * 3 + 2] = target.z;
  }

  return out;
}

/* ───────────────────────────── shaders ──────────────────────────────── */

const POINT_VERTEX = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec2 uPointer;

  attribute vec3 aScatter;
  attribute float aSeed;
  attribute float aRand;

  varying float vSeed;
  varying float vSettle;

  void main() {
    float settle = clamp((uProgress - aSeed * 0.34) / 0.66, 0.0, 1.0);
    settle = settle * settle * (3.0 - 2.0 * settle);

    vec3 pos = mix(aScatter, position, settle);

    /* breathing shimmer once the point has landed */
    float breathe = sin(uTime * 0.9 + aSeed * 14.0);
    pos += vec3(breathe, cos(uTime * 0.7 + aRand * 11.0), sin(uTime * 0.5 + aRand * 7.0)) * 0.009 * settle;

    /* pointer magnet */
    pos.x += uPointer.x * 0.055 * settle * (0.4 + aRand);
    pos.y -= uPointer.y * 0.045 * settle;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;

    float size = uSize * (0.42 + aRand) * uPixelRatio * (1.0 + (1.0 - settle) * 2.4);
    gl_PointSize = size * (260.0 / max(0.001, -mv.z));

    vSeed = aSeed;
    vSettle = settle;
  }
`;

const POINT_FRAGMENT = /* glsl */ `
  uniform vec3 uAccent;
  uniform vec3 uSecondary;
  varying float vSeed;
  varying float vSettle;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float dist = length(uv);
    if (dist > 0.5) discard;
    float alpha = smoothstep(0.5, 0.02, dist);

    vec3 ivory = vec3(0.93, 0.9, 0.85);
    vec3 tint = mix(ivory, uAccent, smoothstep(0.55, 1.0, vSeed));
    tint = mix(tint, uSecondary, smoothstep(0.9, 1.0, vSeed) * 0.5);

    float presence = 0.22 + 0.78 * vSettle;
    gl_FragColor = vec4(tint, alpha * presence * 0.9);
  }
`;

const FLOOR_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FLOOR_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uColor2;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float radius = length(p);

    vec2 gridUv = vUv * vec2(26.0, 26.0) + vec2(0.0, uTime * 0.35);
    vec2 lines = abs(fract(gridUv) - 0.5);
    float grid = 1.0 - smoothstep(0.0, 0.045, min(lines.x, lines.y));

    float falloff = smoothstep(0.95, 0.12, radius);
    float glow = pow(smoothstep(0.7, 0.0, radius), 2.0);

    vec3 color = mix(uColor2, uColor, glow);
    float alpha = (grid * 0.16 + glow * 0.22) * falloff;

    gl_FragColor = vec4(color, alpha);
  }
`;

const BEAM_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    float vertical = pow(vUv.y, 1.6);
    float edge = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);
    float flicker = mix(1.0, 0.86 + 0.14 * sin(uTime * 0.8 + vUv.y * 4.0), 0.35);
    gl_FragColor = vec4(uColor, vertical * edge * 0.16 * flicker);
  }
`;

/* ───────────────────────── scene components ────────────────────────── */

function ScanPortrait({
  parts,
  samples,
  accent,
  secondary,
  reducedMotion,
  pointerRef,
  compact,
}: {
  parts: Part[];
  samples: Float32Array;
  accent: string;
  secondary: string;
  reducedMotion: boolean;
  pointerRef?: React.MutableRefObject<StagePointer>;
  compact: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const scanRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const progress = useRef(0);
  const target = useRef(0);

  const shellGeometries = useMemo(
    () =>
      parts.map((part) => {
        const clone = part.geometry.clone();
        clone.applyMatrix4(part.matrix);
        clone.scale(0.988, 0.988, 0.988);
        return clone;
      }),
    [parts]
  );

  useEffect(() => () => shellGeometries.forEach((geometry) => geometry.dispose()), [shellGeometries]);

  const materialRef = useRef<THREE.ShaderMaterial | null>(null);

  const { geometry, material } = useMemo(() => {
    const count = samples.length / 3;
    const random = mulberry32(4242);
    const scatter = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const rands = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const radius = 1.5 + random() * 2.1;
      const theta = random() * Math.PI * 2;
      const phi = Math.acos(2 * random() - 1);
      scatter[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      scatter[i * 3 + 1] = radius * Math.cos(phi) * 0.75;
      scatter[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) * 0.6;

      seeds[i] = random();
      rands[i] = random();
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(samples, 3));
    geo.setAttribute('aScatter', new THREE.BufferAttribute(scatter, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute('aRand', new THREE.BufferAttribute(rands, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uProgress: { value: 0 },
        uTime: { value: 0 },
        uSize: { value: compact ? 0.024 : 0.03 },
        uPixelRatio: { value: Math.min(typeof window === 'undefined' ? 1 : window.devicePixelRatio, 2) },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uAccent: { value: new THREE.Color(accent) },
        uSecondary: { value: new THREE.Color(secondary) },
      },
      vertexShader: POINT_VERTEX,
      fragmentShader: POINT_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { geometry: geo, material: mat };
  }, [samples, accent, secondary, compact]);



  useEffect(() => {
    materialRef.current = material;
  }, [material]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state, delta) => {
    const pointer = pointerRef?.current ?? { x: 0, y: 0 };
    const t = state.clock.elapsedTime;
    const mat = materialRef.current;
    if (!mat) return;

    /* Hold the particles in their scatter cloud for a beat, then assemble. */
    const assembling = reducedMotion || t > 0.85;
    if (assembling) target.current = 1;
    const speed = reducedMotion ? 6 : 0.95;
    progress.current += (target.current - progress.current) * Math.min(1, delta * speed);
    mat.uniforms.uProgress.value = progress.current;
    mat.uniforms.uTime.value = t;
    mat.uniforms.uPointer.value.set(pointer.x, pointer.y);

    const group = groupRef.current;
    if (group) {
      const yaw = reducedMotion ? 0 : pointer.x * 0.22 + Math.sin(t * 0.24) * 0.08;
      const pitch = reducedMotion ? 0 : -pointer.y * 0.12;
      group.rotation.y += (yaw - group.rotation.y) * Math.min(1, delta * 2.4);
      group.rotation.x += (pitch - group.rotation.x) * Math.min(1, delta * 2.4);
      group.position.y = Math.sin(t * 0.55) * (reducedMotion ? 0 : 0.02);
    }

    if (scanRef.current) {
      const cycle = reducedMotion ? 0.4 : (Math.sin(t * 0.42) + 1) * 0.5;
      scanRef.current.position.y = -1.2 + cycle * 2.3;
      const scanMaterial = scanRef.current.material as THREE.MeshBasicMaterial;
      scanMaterial.opacity = 0.16 + Math.sin(t * 1.6) * 0.04;
    }

    if (ringRef.current) {
      ringRef.current.rotation.z = t * (reducedMotion ? 0 : 0.25);
      ringRef.current.position.y = -1.34 + Math.sin(t * 0.7) * 0.01;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.06, 0]}>
      {/* Dark sculptural shell — the body the scan lives on */}
      {shellGeometries.map((geometry, index) => (
        <mesh key={index} geometry={geometry}>
          <meshStandardMaterial color="#0b0a11" roughness={0.38} metalness={0.42} envMapIntensity={0.4} />
        </mesh>
      ))}

      <points geometry={geometry} material={material} frustumCulled={false} />

      {/* Scanner sheet travelling up the figure */}
      <mesh ref={scanRef} rotation={[0, 0, 0]} position={[0, -0.6, 0]}>
        <planeGeometry args={[3.1, 0.014]} />
        <meshBasicMaterial color={accent} transparent opacity={0.18} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>

      {/* Holographic base ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]} position={[0, -1.34, 0]}>
        <torusGeometry args={[0.94, 0.005, 8, 128]} />
        <meshBasicMaterial color={secondary} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

function VolumetricBeam({ accent, reducedMotion }: { accent: string; reducedMotion: boolean }) {
  void reducedMotion;
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color(accent) }, uTime: { value: 0 } },
        vertexShader: FLOOR_VERTEX,
        fragmentShader: BEAM_FRAGMENT,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    [accent]
  );

  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  useEffect(() => {
    materialRef.current = material;
  }, [material]);

  useEffect(() => () => material.dispose(), [material]);

  useFrame((state) => {
    if (materialRef.current) materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <group position={[0, 0.55, -1.25]}>
      <mesh position={[0, 0, 0]} rotation={[0, 0, 0]} material={material}>
        <coneGeometry args={[1.9, 3.6, 40, 1, true]} />
      </mesh>
      <mesh position={[0, -0.4, 0]} rotation={[0, 0, 0]} scale={[0.55, 1, 0.55]} material={material}>
        <coneGeometry args={[1.4, 3.2, 32, 1, true]} />
      </mesh>
    </group>
  );
}

function PerspectiveFloor({ accent, secondary, reducedMotion }: { accent: string; secondary: string; reducedMotion: boolean }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(accent) },
          uColor2: { value: new THREE.Color(secondary) },
          uTime: { value: 0 },
        },
        vertexShader: FLOOR_VERTEX,
        fragmentShader: FLOOR_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [accent, secondary]
  );

  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  useEffect(() => {
    materialRef.current = material;
  }, [material]);

  useEffect(() => () => material.dispose(), [material]);

  useFrame((state, delta) => {
    if (!reducedMotion && materialRef.current) materialRef.current.uniforms.uTime.value += delta * 0.4;
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.36, 0]} material={material}>
      <planeGeometry args={[10, 10]} />
    </mesh>
  );
}

function DustField({ accent, reducedMotion }: { accent: string; reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);

  const { geometry, material } = useMemo(() => {
    const random = mulberry32(777);
    const count = 340;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (random() - 0.5) * 6;
      positions[i * 3 + 1] = (random() - 0.5) * 4;
      positions[i * 3 + 2] = (random() - 0.5) * 3 - 0.4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: new THREE.Color(accent),
      size: 0.017,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    return { geometry: geo, material: mat };
  }, [accent]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  useFrame((state) => {
    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.02;
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.06;
    }
  });

  return (
    <group ref={groupRef}>
      <points geometry={geometry} material={material} />
    </group>
  );
}

function CameraRig({ pointerRef, reducedMotion }: { pointerRef?: React.MutableRefObject<StagePointer>; reducedMotion: boolean }) {
  useFrame((state, delta) => {
    const pointer = pointerRef?.current ?? { x: 0, y: 0 };
    const t = state.clock.elapsedTime;
    const targetX = reducedMotion ? 0 : pointer.x * 0.32 + Math.sin(t * 0.2) * 0.05;
    const targetY = reducedMotion ? 0 : -pointer.y * 0.18 + 0.04;
    state.camera.position.x += (targetX - state.camera.position.x) * Math.min(1, delta * 1.8);
    state.camera.position.y += (targetY - state.camera.position.y) * Math.min(1, delta * 1.8);
    state.camera.lookAt(0, 0.02, 0);
  });

  return null;
}

/* ───────────────────────── GLB model mount ──────────────────────────── */

class ModelBoundary extends Component<{ children: React.ReactNode; onFail: () => void }, { failed: boolean }> {
  constructor(props: { children: React.ReactNode; onFail: () => void }) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFail();
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

function LoadedModel({ url, accent, secondary }: { url: string; accent: string; secondary: string }) {
  const gltf = useGLTF(url);
  const groupRef = useRef<THREE.Group>(null);

  const prepared = useMemo(() => {
    const scene = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxAxis = Math.max(size.x, size.y, size.z) || 1;
    scene.position.set(-center.x, -center.y, -center.z);
    const wrapper = new THREE.Group();
    wrapper.add(scene);
    wrapper.scale.setScalar(2.6 / maxAxis);
    wrapper.position.y = -0.05;
    return wrapper;
  }, [gltf.scene]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.12;
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.02;
  });

  return (
    <group ref={groupRef}>
      <primitive object={prepared} />
      <pointLight position={[1.6, 1.4, 1.8]} intensity={14} color={accent} distance={7} />
      <pointLight position={[-1.9, 0.4, -1.6]} intensity={10} color={secondary} distance={7} />
    </group>
  );
}

function useModelState(url?: string) {
  const [state, setState] = useState<'none' | 'loading' | 'ready' | 'error'>(url ? 'loading' : 'none');

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    const controller = new AbortController();

    fetch(url, { method: 'HEAD', signal: controller.signal })
      .then((response) => {
        if (cancelled) return;
        const type = response.headers.get('content-type') || '';
        const valid = response.ok && !type.includes('text/html');
        setState(valid ? 'ready' : 'error');
      })
      .catch(() => {
        if (!cancelled) setState('error');
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [url]);

  return [state, () => setState('error')] as const;
}

/* ───────────────────────────── the canvas ───────────────────────────── */

function Scene({
  parts,
  samples,
  compact,
  accentColor,
  secondaryColor,
  reducedMotion,
  pointerRef,
  modelUrl,
  onModelFail,
}: {
  parts: Part[];
  samples: Float32Array;
  compact: boolean;
  accentColor: string;
  secondaryColor: string;
  reducedMotion: boolean;
  pointerRef?: React.MutableRefObject<StagePointer>;
  modelUrl: string;
  onModelFail: () => void;
}) {
  const size = useThree((state) => state.size);

  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[2.6, 2.4, 3.1]} intensity={1.5} color="#fff6ea" />
      <pointLight position={[-2.4, 1.2, -2.2]} intensity={26} color={accentColor} distance={9} />
      <pointLight position={[2.6, -0.6, -1.8]} intensity={16} color={secondaryColor} distance={9} />
      <spotLight position={[0, 3.4, -1.4]} angle={0.9} penumbra={1} intensity={24} color={accentColor} distance={12} />

      <group position={[0, -0.05, 0]}>
        {modelUrl ? (
          <Suspense fallback={null}>
            <ModelBoundary onFail={onModelFail}>
              <LoadedModel url={modelUrl} accent={accentColor} secondary={secondaryColor} />
            </ModelBoundary>
          </Suspense>
        ) : (
          <ScanPortrait
            parts={parts}
            samples={samples}
            accent={accentColor}
            secondary={secondaryColor}
            reducedMotion={reducedMotion}
            pointerRef={pointerRef}
            compact={compact}
          />
        )}
      </group>

      {!modelUrl && (
        <VolumetricBeam accent={accentColor} reducedMotion={reducedMotion} />
      )}

      <PerspectiveFloor accent={accentColor} secondary={secondaryColor} reducedMotion={reducedMotion} />
      <DustField accent={accentColor} reducedMotion={reducedMotion} />

      <SakuraField
        count={size.width < 768 ? 12 : 22}
        height={4.6}
        reducedMotion={reducedMotion}
        pointerRef={pointerRef as React.MutableRefObject<{ x: number; y: number }> | undefined}
      />

      <CameraRig pointerRef={pointerRef} reducedMotion={reducedMotion} />
    </>
  );
}

export default function HeroStage({
  pointerRef,
  accentColor = '#ccff00',
  secondaryColor = '#00ffcc',
  reducedMotion = false,
  modelUrl = '',
  className = '',
}: HeroStageProps) {
  const [webglFailed, setWebglFailed] = useState(false);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 768px), (pointer: coarse)');
    const sync = () => setCompact(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  const parts = useMemo(() => buildPortraitParts(), []);
  const samples = useMemo(() => sampleSurface(parts, compact ? 9000 : 19000), [parts, compact]);
  const [modelState, failModel] = useModelState(modelUrl || undefined);

  useEffect(
    () => () => {
      parts.forEach((part) => part.geometry.dispose());
    },
    [parts]
  );

  if (webglFailed) {
    return (
      <div className={`h-full w-full ${className}`} aria-hidden="true">
        <svg viewBox="0 0 320 420" className="h-full w-full opacity-60" role="presentation">
          <defs>
            <radialGradient id="stage-fallback-glow" cx="50%" cy="38%" r="55%">
              <stop offset="0%" stopColor={accentColor} stopOpacity="0.25" />
              <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="320" height="420" fill="url(#stage-fallback-glow)" />
          <path
            d="M160 96c22 0 38 15 38 36 0 12-5 21-12 27 3 5 5 11 5 17 0 11-8 19-19 21v14h44c33 0 58 22 62 52H42c4-30 29-52 62-52h44v-14c-11-2-19-10-19-21 0-6 2-12 5-17-7-6-12-15-12-27 0-21 16-36 38-36z"
            fill="none"
            stroke={accentColor}
            strokeOpacity="0.5"
            strokeWidth="1.2"
          />
        </svg>
      </div>
    );
  }

  return (
    <div className={`h-full w-full ${className}`} aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: true }}
        camera={{ position: [0, 0.06, 4.3], fov: 40, near: 0.1, far: 40 }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
        }}
        onError={() => setWebglFailed(true)}
        frameloop="always"
      >
        <Scene
          parts={parts}
          samples={samples}
          compact={compact}
          accentColor={accentColor}
          secondaryColor={secondaryColor}
          reducedMotion={reducedMotion}
          pointerRef={pointerRef}
          modelUrl={modelState === 'ready' ? modelUrl : ''}
          onModelFail={failModel}
        />
      </Canvas>
    </div>
  );
}
