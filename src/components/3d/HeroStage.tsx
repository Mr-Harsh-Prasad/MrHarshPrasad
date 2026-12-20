'use client';

import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, useGLTF } from '@react-three/drei';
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
  /** Optional .glb mount — if the file is missing the human bust fallback is used. */
  modelUrl?: string;
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  GLB mount (admin-controlled heroCenterpieceUrl)                    */
/* ------------------------------------------------------------------ */

const modelProbeCache = new Map<string, Promise<boolean>>();

function probeModel(url: string): Promise<boolean> {
  if (typeof window === 'undefined' || !url) return Promise.resolve(false);
  const cached = modelProbeCache.get(url);
  if (cached) return cached;

  const probe = fetch(url, { method: 'HEAD' })
    .then((res) => {
      if (!res.ok) return false;
      const type = res.headers.get('content-type') || '';
      return !type.includes('text/html');
    })
    .catch(() => false);

  modelProbeCache.set(url, probe);
  return probe;
}

class MountBoundary extends Component<{ fallback: React.ReactNode; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function ModelMount({ url, fallback }: { url: string; fallback: React.ReactNode }) {
  const { scene } = useGLTF(url);

  const normalized = useMemo(() => {
    const cloned = scene.clone(true);
    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 2.35 / maxDim;

    cloned.scale.setScalar(scale);
    cloned.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    cloned.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        (child as THREE.Mesh).castShadow = false;
        (child as THREE.Mesh).receiveShadow = false;
      }
    });
    return cloned;
  }, [scene]);

  return (
    <MountBoundary fallback={fallback}>
      <primitive object={normalized} />
    </MountBoundary>
  );
}

/* ------------------------------------------------------------------ */
/*  Stylized human bust — the default mount until a .glb is provided   */
/* ------------------------------------------------------------------ */

interface HumanBustProps {
  accentColor: string;
  secondaryColor: string;
  reducedMotion: boolean;
}

/**
 * A clean, classical-meets-cyber portrait bust built from primitives:
 * tapered plinth → shirt-covered shoulders → neck → skull/jaw → features → hair.
 *
 * Proportions follow a rough canonical head (skull ≈ 1.0 unit, shoulders ≈ 2.6
 * heads wide), so the silhouette reads as a person rather than an abstract form.
 * Everything is disposed on unmount, and the whole group is replaced the moment
 * a `.glb` is supplied through the admin `heroCenterpieceUrl` field.
 */
function HumanBust({ accentColor, secondaryColor, reducedMotion }: HumanBustProps) {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const chestRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Group>(null);

  /* ── Torso: a lathed bust silhouette (waist → shoulders → neck) ── */
  const torsoGeo = useMemo(() => {
    const profile: [number, number][] = [
      [0.26, -0.48],
      [0.44, -0.55],
      [0.72, -0.62],
      [0.93, -0.7],
      [1.1, -0.78],
      [1.19, -0.88],
      [1.22, -1.0],
      [1.18, -1.14],
      [1.1, -1.3],
      [1.0, -1.47],
      [0.9, -1.64],
      [0.82, -1.8],
      [0.78, -1.93],
    ];
    return new THREE.LatheGeometry(
      profile.map(([radius, y]) => new THREE.Vector2(radius, y)),
      96
    );
  }, []);

  /* ── Head + features ── */
  const skullGeo = useMemo(() => new THREE.SphereGeometry(0.5, 64, 48), []);
  const jawGeo = useMemo(() => new THREE.SphereGeometry(0.34, 48, 32), []);
  const chinGeo = useMemo(() => new THREE.SphereGeometry(0.12, 24, 18), []);
  const neckGeo = useMemo(() => new THREE.CylinderGeometry(0.205, 0.285, 0.46, 32), []);
  const noseGeo = useMemo(() => new THREE.ConeGeometry(0.05, 0.18, 24), []);
  const browGeo = useMemo(() => new THREE.BoxGeometry(0.32, 0.04, 0.09), []);
  const eyeGeo = useMemo(() => new THREE.SphereGeometry(0.05, 20, 16), []);
  const earGeo = useMemo(() => new THREE.SphereGeometry(0.095, 20, 16), []);

  /* ── Base ── */
  const plinthGeo = useMemo(() => new THREE.CylinderGeometry(0.78, 0.88, 0.14, 64), []);
  const plinthRingGeo = useMemo(() => new THREE.TorusGeometry(0.8, 0.006, 8, 96), []);
  const haloGeo = useMemo(() => new THREE.TorusGeometry(1.58, 0.004, 8, 128), []);

  /* ── Hair ── */
  const hairCapGeo = useMemo(
    () => new THREE.SphereGeometry(0.53, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.34),
    []
  );
  const hairMassGeo = useMemo(() => new THREE.SphereGeometry(0.2, 24, 18), []);

  /* ── Materials: ivory plaster, graphite hair, brushed base ── */
  const plasterMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#e7dfd2',
        roughness: 0.6,
        metalness: 0.1,
        clearcoat: 0.22,
        clearcoatRoughness: 0.68,
        emissive: new THREE.Color(accentColor),
        emissiveIntensity: 0.012,
      }),
    [accentColor]
  );

  const hairMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#131117',
        roughness: 0.36,
        metalness: 0.48,
        clearcoat: 0.85,
        clearcoatRoughness: 0.3,
      }),
    []
  );

  const plinthMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#191a20', roughness: 0.3, metalness: 0.92 }),
    []
  );

  const eyeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2b2723',
        roughness: 0.45,
        metalness: 0.1,
      }),
    []
  );

  const lipMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#cbb2a4',
        roughness: 0.52,
        metalness: 0.06,
        clearcoat: 0.3,
      }),
    []
  );

  const accentMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.4, toneMapped: false }),
    [accentColor]
  );

  const secondaryMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: secondaryColor, transparent: true, opacity: 0.2, toneMapped: false }),
    [secondaryColor]
  );

  useEffect(() => {
    return () => {
      [
        torsoGeo,
        skullGeo,
        jawGeo,
        chinGeo,
        neckGeo,
        noseGeo,
        browGeo,
        eyeGeo,
        earGeo,
        plinthGeo,
        plinthRingGeo,
        haloGeo,
        hairCapGeo,
        hairMassGeo,
      ].forEach((geo) => geo.dispose());
      [plasterMat, hairMat, plinthMat, eyeMat, lipMat, accentMat, secondaryMat].forEach((mat) =>
        mat.dispose()
      );
    };
  }, [
    torsoGeo,
    skullGeo,
    jawGeo,
    chinGeo,
    neckGeo,
    noseGeo,
    browGeo,
    eyeGeo,
    earGeo,
    plinthGeo,
    plinthRingGeo,
    haloGeo,
    hairCapGeo,
    hairMassGeo,
    plasterMat,
    hairMat,
    plinthMat,
    eyeMat,
    lipMat,
    accentMat,
    secondaryMat,
  ]);

  /* Wavy hair built from a cap plus soft, blended volumes (no "grape" clusters). */
  const hairVolumes = useMemo(
    () =>
      [
        /* fringe — soft lobes that overlap the hairline so it never reads as a helmet rim */
        { p: [-0.24, 0.32, 0.34], s: [0.42, 0.2, 0.28], r: [0.3, 0.2, 0.35] },
        { p: [-0.05, 0.335, 0.38], s: [0.46, 0.21, 0.3], r: [0.35, 0.05, 0.1] },
        { p: [0.14, 0.325, 0.36], s: [0.4, 0.2, 0.27], r: [0.3, -0.1, -0.15] },
        { p: [0.3, 0.3, 0.28], s: [0.34, 0.22, 0.26], r: [0.2, -0.2, -0.4] },
        { p: [-0.36, 0.3, 0.22], s: [0.3, 0.24, 0.26], r: [0.1, 0.3, 0.5] },
        /* crown waves */
        { p: [-0.08, 0.44, 0.16], s: [0.64, 0.32, 0.48], r: [0.2, 0.1, 0.18] },
        { p: [0.16, 0.43, 0.08], s: [0.58, 0.3, 0.44], r: [-0.15, -0.1, -0.2] },
        { p: [0.02, 0.47, -0.12], s: [0.72, 0.34, 0.6], r: [0.1, 0, 0] },
        { p: [0, 0.1, -0.2], s: [1.55, 1.45, 1.25], r: [0.05, 0.2, 0] },
        { p: [-0.16, 0.02, -0.24], s: [1.15, 1.05, 0.9], r: [0.1, 0, 0.35] },
        { p: [0.16, 0.04, -0.22], s: [1.05, 0.95, 0.85], r: [-0.1, 0, -0.3] },
        { p: [-0.43, 0.06, 0.04], s: [0.34, 0.62, 0.4], r: [0, 0.12, 0.18] },
        { p: [0.43, 0.06, 0.04], s: [0.34, 0.62, 0.4], r: [0, -0.12, -0.18] },
      ] as { p: [number, number, number]; s: [number, number, number]; r: [number, number, number] }[],
    []
  );

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;

    // Barely-there life: slow glance, quiet breathing, floating base.
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.3) * 0.07;
      headRef.current.rotation.x = Math.sin(t * 0.22 + 1.1) * 0.026;
      headRef.current.rotation.z = Math.sin(t * 0.17) * 0.01;
    }
    if (chestRef.current) {
      chestRef.current.scale.set(1, 1 + Math.sin(t * 0.8) * 0.005, 1);
    }
    if (rootRef.current) {
      rootRef.current.position.y = -0.06 + Math.sin(t * 0.5) * 0.01;
    }
    if (haloRef.current) {
      haloRef.current.rotation.z = t * 0.045;
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.06, 0]}>
      {/* Studio halo behind the head */}
      <group ref={haloRef} position={[0, -0.3, -1.1]}>
        <mesh geometry={haloGeo} material={secondaryMat} rotation={[0.06, 0, 0]} />
        <mesh geometry={haloGeo} material={accentMat} scale={1.1} rotation={[0.06, 0, 0.7]} />
      </group>

      {/* Practical lights inside the sculpture for a lit-from-within feel */}
      <pointLight color={accentColor} intensity={2.6} distance={4} decay={2} position={[0, 0.2, -0.85]} />
      <pointLight color="#fff3e2" intensity={2.2} distance={3.4} decay={2} position={[0.5, 0.5, 1.4]} />

      {/* ── Chest / shoulders (lathed, flattened front-to-back) ── */}
      <group ref={chestRef}>
        <mesh geometry={torsoGeo} material={plasterMat} scale={[1, 1, 0.66]} />

        {/* Plinth */}
        <mesh geometry={plinthGeo} material={plinthMat} position={[0, -1.95, 0]} />
        <mesh geometry={plinthRingGeo} material={accentMat} position={[0, -1.9, 0]} rotation={[Math.PI / 2, 0, 0]} />
      </group>

      {/* ── Neck ── */}
      <mesh geometry={neckGeo} material={plasterMat} position={[0, -0.5, -0.01]} />

      {/* ── Head ── */}
      <group ref={headRef} position={[0, 0.215, 0]} scale={1.06}>
        {/* Cranium, jaw, chin */}
        <mesh geometry={skullGeo} material={plasterMat} scale={[0.88, 1.03, 0.93]} />
        <mesh geometry={jawGeo} material={plasterMat} position={[0, -0.17, 0.03]} scale={[0.82, 0.68, 0.86]} />
        <mesh geometry={chinGeo} material={plasterMat} position={[0, -0.31, 0.17]} scale={[1, 0.8, 0.9]} />

        {/* Brow, nose, lips */}
        <mesh geometry={eyeGeo} material={plasterMat} position={[0, 0.155, 0.385]} rotation={[-0.1, 0, 0]} scale={[3.4, 0.6, 1.5]} />
        <mesh geometry={noseGeo} material={plasterMat} position={[0, -0.015, 0.455]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.8]} />
        <mesh geometry={eyeGeo} material={lipMat} position={[0, -0.195, 0.418]} scale={[1.15, 0.34, 0.3]} />

        {/* Eyes — small, matte, slightly recessed */}
        <mesh geometry={eyeGeo} material={eyeMat} position={[-0.155, 0.095, 0.428]} scale={[0.9, 0.74, 0.5]} />
        <mesh geometry={eyeGeo} material={eyeMat} position={[0.155, 0.095, 0.428]} scale={[0.9, 0.74, 0.5]} />

        {/* Brows — tiny graphite strokes over the ridge */}
        <mesh geometry={hairMassGeo} material={hairMat} position={[-0.16, 0.185, 0.4]} rotation={[0.1, 0, -0.1]} scale={[0.72, 0.13, 0.2]} />
        <mesh geometry={hairMassGeo} material={hairMat} position={[0.16, 0.185, 0.4]} rotation={[0.1, 0, 0.1]} scale={[0.72, 0.13, 0.2]} />

        {/* Rounded nose tip */}
        <mesh geometry={eyeGeo} material={plasterMat} position={[0, -0.05, 0.508]} scale={[1, 0.95, 0.9]} />

        {/* Ears */}
        <mesh geometry={earGeo} material={plasterMat} position={[-0.435, 0.02, 0.0]} scale={[0.5, 1, 0.55]} />
        <mesh geometry={earGeo} material={plasterMat} position={[0.435, 0.02, 0.0]} scale={[0.5, 1, 0.55]} />

        {/* Hair: crown cap + blended waves + back mass */}
        <mesh geometry={hairCapGeo} material={hairMat} position={[0, 0.035, -0.02]} rotation={[-0.06, 0.06, 0]} scale={[0.99, 1.03, 1.03]} />
        {hairVolumes.map((volume, index) => (
          <mesh
            key={index}
            geometry={hairMassGeo}
            material={hairMat}
            position={volume.p}
            scale={volume.s}
            rotation={volume.r}
          />
        ))}
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Rig / lighting / camera                                            */
/* ------------------------------------------------------------------ */

function CameraRig({ pointerRef, reducedMotion }: { pointerRef?: React.MutableRefObject<StagePointer>; reducedMotion: boolean }) {
  const { camera } = useThree();
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const px = pointerRef?.current.x ?? 0;
    const py = pointerRef?.current.y ?? 0;

    target.set(px * 0.55, 0.15 - py * 0.38, camera.position.z);
    camera.position.lerp(target, 1 - Math.exp(-2.2 * dt));
    camera.lookAt(0, 0.05, 0);
  });

  return null;
}

function StageRig({
  pointerRef,
  accentColor,
  secondaryColor,
  reducedMotion,
  modelUrl,
  hasModel,
}: {
  pointerRef?: React.MutableRefObject<StagePointer>;
  accentColor: string;
  secondaryColor: string;
  reducedMotion: boolean;
  modelUrl: string;
  hasModel: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { size } = useThree();
  const isCompact = size.width < 900;

  useFrame((_, delta) => {
    if (!groupRef.current || reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const px = pointerRef?.current.x ?? 0;
    const py = pointerRef?.current.y ?? 0;

    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      px * 0.42,
      1 - Math.exp(-3 * dt)
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      -py * 0.26,
      1 - Math.exp(-3 * dt)
    );
  });

  return (
    <>
      <ambientLight intensity={0.3} color="#cfd8e4" />
      <hemisphereLight args={['#ffffff', '#0a0a12', 0.35]} />

      {/* Warm key from camera-left — sculpts the face */}
      <directionalLight position={[3.6, 3.1, 4.4]} intensity={2.4} color="#fff6ec" />

      {/* White rim from behind — carves the silhouette */}
      <spotLight
        position={[-4.2, 2.6, -3.6]}
        angle={0.85}
        penumbra={0.9}
        intensity={58}
        color="#ffffff"
        distance={22}
      />

      {/* Neon rim in the admin-theme accent */}
      <pointLight position={[2.6, 1.5, -2.3]} intensity={26} distance={13} decay={2} color={accentColor} />

      {/* Cool secondary bounce */}
      <pointLight position={[-2.1, -1.6, 2.3]} intensity={11} distance={11} decay={2} color={secondaryColor} />

      {/* Soft frontal fill so the eyes never go fully dark */}
      <pointLight position={[0, 0.8, 3.4]} intensity={5} distance={9} decay={2} color="#ffe9d6" />

      <group
        ref={groupRef}
        position={isCompact ? [0, 0.95, 0] : [1.65, 0.05, 0]}
        scale={isCompact ? 0.7 : 1}
      >
        <Float speed={reducedMotion ? 0 : 1.35} rotationIntensity={reducedMotion ? 0 : 0.25} floatIntensity={reducedMotion ? 0 : 0.55}>
          {hasModel && modelUrl ? (
            <Suspense
              fallback={
                <HumanBust accentColor={accentColor} secondaryColor={secondaryColor} reducedMotion={reducedMotion} />
              }
            >
              <ModelMount
                url={modelUrl}
                fallback={
                  <HumanBust accentColor={accentColor} secondaryColor={secondaryColor} reducedMotion={reducedMotion} />
                }
              />
            </Suspense>
          ) : (
            <HumanBust accentColor={accentColor} secondaryColor={secondaryColor} reducedMotion={reducedMotion} />
          )}
        </Float>
      </group>

      <SakuraField count={isCompact ? 14 : 26} reducedMotion={reducedMotion} pointerRef={pointerRef} />

      <CameraRig pointerRef={pointerRef} reducedMotion={reducedMotion} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Public component                                                   */
/* ------------------------------------------------------------------ */

export default function HeroStage({
  pointerRef,
  accentColor = '#ccff00',
  secondaryColor = '#00ffcc',
  reducedMotion = false,
  modelUrl = '',
  className = '',
}: HeroStageProps) {
  const [webglReady, setWebglReady] = useState(false);
  const [hasModel, setHasModel] = useState(false);

  useEffect(() => {
    let alive = true;

    const probe = () => {
      try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
        if (alive) setWebglReady(Boolean(gl));
      } catch {
        if (alive) setWebglReady(false);
      }
    };

    probe();

    if (modelUrl) {
      probeModel(modelUrl).then((exists) => {
        if (alive) setHasModel(exists);
      });
    }

    return () => {
      alive = false;
    };
  }, [modelUrl]);

  if (!webglReady) {
    return (
      <div className={`relative w-full h-full flex items-center justify-center ${className}`} aria-hidden="true">
        <svg viewBox="0 0 400 400" className="w-[62%] max-w-[330px] opacity-80" fill="none">
          <circle cx="200" cy="200" r="152" stroke={accentColor} strokeWidth="0.7" strokeDasharray="3 8" opacity="0.35" />
          <circle cx="200" cy="200" r="120" stroke="#ffffff" strokeWidth="0.4" opacity="0.16" />
          {/* head + hair silhouette */}
          <path
            d="M200 92c26 0 45 19 45 45 0 12-4 23-4 33 0 12 6 20 6 31 0 26-20 42-47 42s-47-16-47-42c0-11 6-19 6-31 0-10-4-21-4-33 0-26 19-45 45-45Z"
            stroke="#ffffff"
            strokeWidth="1.4"
            fill="rgba(255,255,255,0.03)"
          />
          <path
            d="M160 128c8-16 24-26 40-26s32 10 40 26c-6-6-19-12-40-12s-34 6-40 12Z"
            fill={accentColor}
            opacity="0.5"
          />
          {/* eyes */}
          <circle cx="184" cy="168" r="3" fill={accentColor} opacity="0.9" />
          <circle cx="216" cy="168" r="3" fill={accentColor} opacity="0.9" />
          {/* neck + shoulders */}
          <path d="M186 236v22M214 236v22" stroke="#ffffff" strokeWidth="1.2" opacity="0.5" />
          <path
            d="M120 312c0-30 32-50 80-50s80 20 80 50"
            stroke="#ffffff"
            strokeWidth="1.4"
            fill="rgba(255,255,255,0.02)"
          />
          <path d="M200 268l-18 44M200 268l18 44" stroke={accentColor} strokeWidth="0.9" opacity="0.45" />
          <ellipse cx="200" cy="332" rx="104" ry="14" stroke={accentColor} strokeWidth="0.7" opacity="0.3" />
        </svg>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full ${className}`} aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.15, 6], fov: 42, near: 0.1, far: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
        }}
        style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
      >
        <StageRig
          pointerRef={pointerRef}
          accentColor={accentColor}
          secondaryColor={secondaryColor}
          reducedMotion={reducedMotion}
          modelUrl={modelUrl}
          hasModel={hasModel}
        />
      </Canvas>
    </div>
  );
}
