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
  /** Optional .glb mount — if the file is missing the procedural sculpture is used. */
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
/*  Procedural metallic sculpture                                      */
/* ------------------------------------------------------------------ */

function Sculpture({
  accentColor,
  secondaryColor,
  reducedMotion,
}: {
  accentColor: string;
  secondaryColor: string;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const knotRef = useRef<THREE.Mesh>(null);
  const shellRef = useRef<THREE.Mesh>(null);
  const ringsRef = useRef<THREE.Group>(null);
  const shardsRef = useRef<THREE.Group>(null);

  const knotGeo = useMemo(() => new THREE.TorusKnotGeometry(0.74, 0.2, 190, 26, 2, 3), []);
  const shellGeo = useMemo(() => new THREE.IcosahedronGeometry(1.62, 1), []);
  const shellGeoInner = useMemo(() => new THREE.OctahedronGeometry(1.18, 0), []);
  const coreGeo = useMemo(() => new THREE.IcosahedronGeometry(0.26, 1), []);
  const ringGeo = useMemo(() => new THREE.TorusGeometry(1, 0.0035, 8, 128), []);
  const shardGeo = useMemo(() => new THREE.TetrahedronGeometry(0.09, 0), []);

  const metalMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#c9ced8',
        metalness: 0.96,
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.22,
        emissive: new THREE.Color(accentColor),
        emissiveIntensity: 0.05,
      }),
    [accentColor]
  );

  const wireMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: accentColor,
        wireframe: true,
        transparent: true,
        opacity: 0.2,
        toneMapped: false,
      }),
    [accentColor]
  );

  const ghostMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: secondaryColor,
        wireframe: true,
        transparent: true,
        opacity: 0.1,
        toneMapped: false,
      }),
    [secondaryColor]
  );

  const coreMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: accentColor, toneMapped: false }),
    [accentColor]
  );

  const ringMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0.35,
        toneMapped: false,
      }),
    [accentColor]
  );

  const ringMatAlt = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: secondaryColor,
        transparent: true,
        opacity: 0.22,
        toneMapped: false,
      }),
    [secondaryColor]
  );

  const shardMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        metalness: 0.9,
        roughness: 0.2,
        emissive: new THREE.Color(accentColor),
        emissiveIntensity: 0.35,
      }),
    [accentColor]
  );

  useEffect(() => {
    return () => {
      [knotGeo, shellGeo, shellGeoInner, coreGeo, ringGeo, shardGeo].forEach((g) => g.dispose());
      [metalMat, wireMat, ghostMat, coreMat, ringMat, ringMatAlt, shardMat].forEach((m) => m.dispose());
    };
  }, [
    knotGeo,
    shellGeo,
    shellGeoInner,
    coreGeo,
    ringGeo,
    shardGeo,
    metalMat,
    wireMat,
    ghostMat,
    coreMat,
    ringMat,
    ringMatAlt,
    shardMat,
  ]);

  const shards = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const angle = (index / 7) * Math.PI * 2;
        const radius = 1.85 + (index % 3) * 0.22;
        return {
          position: [
            Math.cos(angle) * radius,
            Math.sin(angle * 1.6) * 0.85,
            Math.sin(angle) * radius,
          ] as [number, number, number],
          rotation: [angle, angle * 0.5, angle * 0.2] as [number, number, number],
          scale: 0.7 + (index % 4) * 0.22,
        };
      }),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    if (reducedMotion) return;

    if (knotRef.current) {
      knotRef.current.rotation.x = t * 0.16;
      knotRef.current.rotation.y = t * 0.24;
    }
    if (shellRef.current) {
      shellRef.current.rotation.y = -t * 0.08;
      shellRef.current.rotation.x = Math.sin(t * 0.25) * 0.14;
    }
    if (ringsRef.current) {
      ringsRef.current.rotation.z = t * 0.12;
      ringsRef.current.rotation.x = Math.sin(t * 0.3) * 0.3;
    }
    if (shardsRef.current) {
      shardsRef.current.rotation.y = t * 0.17;
      shardsRef.current.children.forEach((child, index) => {
        child.rotation.x += dt * (0.2 + index * 0.03);
        child.rotation.z += dt * 0.15;
      });
    }
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 0.7) * 0.06;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Inner glowing reactor */}
      <mesh geometry={coreGeo} material={coreMat} />
      <pointLight color={accentColor} intensity={9} distance={7} decay={2} />

      {/* Metallic knot */}
      <mesh ref={knotRef} geometry={knotGeo} material={metalMat} />

      {/* Wireframe containment shells */}
      <mesh ref={shellRef} geometry={shellGeo} material={wireMat} scale={1.02} />
      <mesh geometry={shellGeoInner} material={ghostMat} rotation={[0.4, 0.7, 0.2]} />

      {/* Orbital rings */}
      <group ref={ringsRef} rotation={[1.15, 0.2, 0]}>
        <mesh geometry={ringGeo} material={ringMat} scale={1.78} />
        <mesh geometry={ringGeo} material={ringMatAlt} scale={2.12} rotation={[0.9, 0.5, 0.2]} />
        <mesh geometry={ringGeo} scale={2.42} rotation={[-0.7, 1.1, 0.4]}>
          <meshBasicMaterial color={accentColor} transparent opacity={0.16} toneMapped={false} />
        </mesh>
      </group>

      {/* Floating metallic shards */}
      <group ref={shardsRef}>
        {shards.map((shard, index) => (
          <mesh
            key={index}
            geometry={shardGeo}
            material={shardMat}
            position={shard.position}
            rotation={shard.rotation}
            scale={shard.scale}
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
      <ambientLight intensity={0.45} color="#b9c6d8" />
      <hemisphereLight args={['#ffffff', '#0a0a12', 0.4]} />

      {/* Key */}
      <directionalLight position={[4.2, 5.4, 4.6]} intensity={2.2} color="#ffffff" />

      {/* White rim from behind — carves the silhouette */}
      <spotLight
        position={[-4.6, 3.4, -3.8]}
        angle={0.8}
        penumbra={0.9}
        intensity={70}
        color="#ffffff"
        distance={22}
      />

      {/* Neon rim in the admin-theme accent */}
      <pointLight position={[3.4, 1.6, -2.6]} intensity={32} distance={14} decay={2} color={accentColor} />

      {/* Cool secondary bounce */}
      <pointLight position={[-2.4, -2.2, 2.8]} intensity={18} distance={12} decay={2} color={secondaryColor} />

      <group
        ref={groupRef}
        position={isCompact ? [0, 0.95, 0] : [1.65, 0.05, 0]}
        scale={isCompact ? 0.7 : 1}
      >
        <Float speed={reducedMotion ? 0 : 1.35} rotationIntensity={reducedMotion ? 0 : 0.25} floatIntensity={reducedMotion ? 0 : 0.55}>
          {hasModel && modelUrl ? (
            <Suspense
              fallback={
                <Sculpture accentColor={accentColor} secondaryColor={secondaryColor} reducedMotion={reducedMotion} />
              }
            >
              <ModelMount
                url={modelUrl}
                fallback={
                  <Sculpture accentColor={accentColor} secondaryColor={secondaryColor} reducedMotion={reducedMotion} />
                }
              />
            </Suspense>
          ) : (
            <Sculpture accentColor={accentColor} secondaryColor={secondaryColor} reducedMotion={reducedMotion} />
          )}
        </Float>
      </group>

      <SakuraField count={isCompact ? 26 : 46} reducedMotion={reducedMotion} pointerRef={pointerRef} />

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
        <svg viewBox="0 0 400 400" className="w-[70%] max-w-[380px] opacity-70" fill="none">
          <circle cx="200" cy="200" r="150" stroke={accentColor} strokeWidth="0.7" strokeDasharray="3 7" opacity="0.4" />
          <circle cx="200" cy="200" r="112" stroke="#ffffff" strokeWidth="0.5" opacity="0.22" />
          <polygon
            points="200,92 262,128 285,196 244,258 156,258 115,196 138,128"
            stroke="#ffffff"
            strokeWidth="1.2"
            fill="rgba(255,255,255,0.02)"
          />
          <polygon points="200,120 240,170 200,240 160,170" stroke={accentColor} strokeWidth="1" opacity="0.8" />
          <circle cx="200" cy="196" r="16" fill={accentColor} opacity="0.85" />
          <ellipse cx="200" cy="200" rx="150" ry="46" stroke={accentColor} strokeWidth="0.6" opacity="0.25" transform="rotate(-18 200 200)" />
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
