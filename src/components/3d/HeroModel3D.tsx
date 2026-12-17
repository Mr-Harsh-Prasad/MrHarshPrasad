'use client';

import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

export interface PointerNormalized {
  x: number;
  y: number;
}

export interface HeroModel3DProps {
  /** Path to the GLB model inside /public */
  modelUrl?: string;
  /** Shared normalized pointer coordinates (-1..1) for synchronized dual-layer parallax */
  pointerRef?: React.MutableRefObject<PointerNormalized>;
  /** Lime-green rim accent color */
  accentColor?: string;
  /** Secondary highlight color */
  secondaryColor?: string;
  /** Whether reduced motion is active */
  reducedMotion?: boolean;
  /** Visual variant for subtle optical clarity boost inside the top lens */
  variant?: 'base' | 'lens';
  /** Optional className for the wrapper container */
  className?: string;
}

// Cache HEAD probe results per modelUrl so dual layers never fire duplicate requests
const modelAvailabilityCache = new Map<string, Promise<boolean>>();

function checkModelAvailable(url: string): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  const existing = modelAvailabilityCache.get(url);
  if (existing) return existing;

  const probe = fetch(url, { method: 'HEAD' })
    .then((res) => {
      if (!res.ok) return false;
      const contentType = res.headers.get('content-type') || '';
      return !contentType.includes('text/html');
    })
    .catch(() => false);

  modelAvailabilityCache.set(url, probe);
  return probe;
}

interface ModelErrorBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

interface ModelErrorBoundaryState {
  hasError: boolean;
}

class ModelErrorBoundary extends Component<ModelErrorBoundaryProps, ModelErrorBoundaryState> {
  state: ModelErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ModelErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface GLBModelProps {
  url: string;
}

function GLBModel({ url }: GLBModelProps) {
  const { scene } = useGLTF(url);

  // Clone per-Canvas instance so Bottom & Top layers each own an independent scene graph
  const normalizedScene = useMemo(() => {
    const cloned = scene.clone(true);
    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const targetScale = 2.65 / maxDim;

    cloned.scale.setScalar(targetScale);
    cloned.position.set(
      -center.x * targetScale,
      -center.y * targetScale,
      -center.z * targetScale
    );

    cloned.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = false;
        mesh.receiveShadow = false;
      }
    });

    return cloned;
  }, [scene]);

  return <primitive object={normalizedScene} />;
}

interface FallbackSculptureBustProps {
  accentColor: string;
  secondaryColor: string;
  variant: 'base' | 'lens';
}

function FallbackSculptureBust({
  accentColor,
  variant,
}: FallbackSculptureBustProps) {
  const headGeo = useMemo(() => new THREE.IcosahedronGeometry(0.68, 2), []);
  const headWireGeo = useMemo(() => new THREE.IcosahedronGeometry(0.71, 2), []);
  const visorGeo = useMemo(() => new THREE.TorusGeometry(0.56, 0.025, 12, 48, Math.PI * 1.15), []);
  const neckGeo = useMemo(() => new THREE.CylinderGeometry(0.24, 0.3, 0.42, 16), []);
  const shouldersGeo = useMemo(() => new THREE.CylinderGeometry(0.78, 1.05, 0.72, 8), []);
  const shouldersWireGeo = useMemo(() => new THREE.EdgesGeometry(shouldersGeo), [shouldersGeo]);
  const plinthGeo = useMemo(() => new THREE.CylinderGeometry(1.12, 1.18, 0.14, 8), []);

  const obsidianMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: variant === 'lens' ? '#141614' : '#101010',
        metalness: 0.82,
        roughness: 0.24,
        flatShading: true,
      }),
    [variant]
  );

  const accentWireMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: accentColor,
        wireframe: true,
        transparent: true,
        opacity: variant === 'lens' ? 0.55 : 0.42,
      }),
    [accentColor, variant]
  );

  const visorMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: variant === 'lens' ? 1.5 : 0.95,
        metalness: 0.4,
        roughness: 0.15,
      }),
    [accentColor, variant]
  );

  const edgeLineMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: variant === 'lens' ? 0.45 : 0.28,
      }),
    [variant]
  );

  useEffect(() => {
    return () => {
      headGeo.dispose();
      headWireGeo.dispose();
      visorGeo.dispose();
      neckGeo.dispose();
      shouldersGeo.dispose();
      shouldersWireGeo.dispose();
      plinthGeo.dispose();
      obsidianMat.dispose();
      accentWireMat.dispose();
      visorMat.dispose();
      edgeLineMat.dispose();
    };
  }, [
    headGeo,
    headWireGeo,
    visorGeo,
    neckGeo,
    shouldersGeo,
    shouldersWireGeo,
    plinthGeo,
    obsidianMat,
    accentWireMat,
    visorMat,
    edgeLineMat,
  ]);

  return (
    <group position={[0, -0.08, 0]}>
      {/* Sculpted Cranium */}
      <group position={[0, 0.62, 0]}>
        <mesh geometry={headGeo} material={obsidianMat} scale={[0.88, 1.12, 0.96]} />
        <mesh geometry={headWireGeo} material={accentWireMat} scale={[0.9, 1.14, 0.98]} />

        {/* Augmented Visor Arc */}
        <mesh
          geometry={visorGeo}
          material={visorMat}
          position={[0, 0.08, 0.14]}
          rotation={[0.08, -Math.PI * 0.075, 0]}
        />
      </group>

      {/* Neck Column */}
      <mesh geometry={neckGeo} material={obsidianMat} position={[0, -0.1, 0]} />

      {/* Brutalist Faceted Shoulders / Torso */}
      <group position={[0, -0.58, 0]}>
        <mesh geometry={shouldersGeo} material={obsidianMat} rotation={[0, Math.PI / 8, 0]} />
        <lineSegments
          geometry={shouldersWireGeo}
          material={edgeLineMat}
          rotation={[0, Math.PI / 8, 0]}
          scale={[1.005, 1.005, 1.005]}
        />
      </group>

      {/* Base Plinth */}
      <mesh geometry={plinthGeo} material={obsidianMat} position={[0, -1.0, 0]} />
    </group>
  );
}

interface SceneRigProps {
  modelUrl: string;
  hasGlb: boolean;
  pointerRef?: React.MutableRefObject<PointerNormalized>;
  accentColor: string;
  secondaryColor: string;
  reducedMotion: boolean;
  variant: 'base' | 'lens';
  onContextLost: () => void;
}

function SceneRig({
  modelUrl,
  hasGlb,
  pointerRef,
  accentColor,
  secondaryColor,
  reducedMotion,
  variant,
  onContextLost,
}: SceneRigProps) {
  const rigRef = useRef<THREE.Group>(null);
  const { gl } = useThree();

  useEffect(() => {
    const canvas = gl.domElement;
    const handleLost = (e: Event) => {
      e.preventDefault();
      onContextLost();
    };
    canvas.addEventListener('webglcontextlost', handleLost);
    return () => canvas.removeEventListener('webglcontextlost', handleLost);
  }, [gl, onContextLost]);

  useFrame((_, delta) => {
    if (!rigRef.current) return;
    const t = performance.now() * 0.001;
    const px = pointerRef?.current.x ?? 0;
    const py = pointerRef?.current.y ?? 0;

    const idleYaw = reducedMotion ? 0 : Math.sin(t * 0.55) * 0.16;
    const idleFloatY = reducedMotion ? 0 : Math.sin(t * 1.1) * 0.06;

    const targetRotY = px * 0.36 + idleYaw;
    const targetRotX = -py * 0.22;

    const smoothFactor = reducedMotion ? 1 : 1 - Math.exp(-6 * Math.min(delta, 0.05));
    rigRef.current.rotation.y = THREE.MathUtils.lerp(
      rigRef.current.rotation.y,
      targetRotY,
      smoothFactor
    );
    rigRef.current.rotation.x = THREE.MathUtils.lerp(
      rigRef.current.rotation.x,
      targetRotX,
      smoothFactor
    );
    rigRef.current.position.y = idleFloatY;
  });

  const fallbackBust = (
    <FallbackSculptureBust
      accentColor={accentColor}
      secondaryColor={secondaryColor}
      variant={variant}
    />
  );

  return (
    <>
      {/* Balanced Studio + High-Contrast Rim Lighting (white + #c4ff00 lime accent) */}
      <ambientLight intensity={variant === 'lens' ? 0.42 : 0.32} color="#e5e5e5" />
      <hemisphereLight args={['#ffffff', '#111111', 0.45]} />

      {/* Crisp White Key Light */}
      <directionalLight position={[3.5, 4.5, 4.5]} intensity={1.7} color="#ffffff" />

      {/* White Left-Back Rim Light for razor-sharp silhouette pop */}
      <spotLight
        position={[-4.5, 3.8, -3.5]}
        angle={0.75}
        penumbra={0.8}
        intensity={variant === 'lens' ? 38 : 28}
        color="#ffffff"
      />

      {/* #c4ff00 Lime-Green Right-Back Rim Light */}
      <pointLight
        position={[3.6, 1.8, -2.8]}
        intensity={variant === 'lens' ? 28 : 20}
        distance={14}
        decay={1.8}
        color={accentColor}
      />

      {/* Subtle Lime Upward Underlight */}
      <pointLight
        position={[0, -3.2, 2.4]}
        intensity={variant === 'lens' ? 8 : 5}
        distance={10}
        decay={2}
        color={accentColor}
      />

      <group ref={rigRef}>
        {hasGlb ? (
          <ModelErrorBoundary fallback={fallbackBust}>
            <Suspense fallback={fallbackBust}>
              <GLBModel url={modelUrl} />
            </Suspense>
          </ModelErrorBoundary>
        ) : (
          fallbackBust
        )}
      </group>
    </>
  );
}

export default function HeroModel3D({
  modelUrl = '/models/me.glb',
  pointerRef,
  accentColor = '#c4ff00',
  secondaryColor = '#ffffff',
  reducedMotion = false,
  variant = 'base',
  className = '',
}: HeroModel3DProps) {
  const [hasGlb, setHasGlb] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    let active = true;

    const rafId = requestAnimationFrame(() => {
      if (!active) return;
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (gl && active) {
          setWebglReady(true);
        }
      } catch {
        if (active) setWebglReady(false);
      }
    });

    checkModelAvailable(modelUrl).then((exists) => {
      if (active) {
        setHasGlb(exists);
      }
    });

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
    };
  }, [modelUrl]);

  if (!webglReady || contextLost) {
    // Clean geometric wireframe fallback when WebGL is unavailable
    return (
      <div
        className={`relative w-full h-full flex items-center justify-center ${className}`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 320 360"
          className="w-64 h-72 md:w-80 md:h-96 opacity-75"
          fill="none"
        >
          <circle cx="160" cy="180" r="132" stroke={accentColor} strokeWidth="0.8" strokeDasharray="4 6" opacity="0.45" />
          <circle cx="160" cy="180" r="102" stroke="#ffffff" strokeWidth="0.6" opacity="0.25" />
          <polygon points="160,62 204,92 212,150 186,184 134,184 108,150 116,92" stroke="#ffffff" strokeWidth="1.4" fill="rgba(196,255,0,0.04)" />
          <path d="M120 122 L200 122" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
          <polygon points="134,196 186,196 244,242 232,296 88,296 76,242" stroke="#ffffff" strokeWidth="1.2" fill="rgba(255,255,255,0.03)" />
        </svg>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full ${className}`}>
      <Canvas
        camera={{ position: [0, 0.1, 4.4], fov: 38 }}
        dpr={[1, 1.75]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
      >
        <SceneRig
          modelUrl={modelUrl}
          hasGlb={hasGlb}
          pointerRef={pointerRef}
          accentColor={accentColor}
          secondaryColor={secondaryColor}
          reducedMotion={reducedMotion}
          variant={variant}
          onContextLost={() => setContextLost(true)}
        />
      </Canvas>
    </div>
  );
}
