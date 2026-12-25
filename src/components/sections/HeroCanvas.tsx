"use client";

import { useRef, useEffect, useCallback, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  Environment,
  Effects,
  PerspectiveCamera,
} from "@react-three/drei";
import * as THREE from "three";
import { lerp } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Utilities                                                          */
/* ------------------------------------------------------------------ */

/** Build a small 5-petal sakura sprite on a canvas for use as a texture. */
function makeSakuraCanvas(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  const cx = 64;
  const cy = 64;
  const r = 42;

  const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
  grad.addColorStop(0, "rgba(255, 255, 255, 0.9)");
  grad.addColorStop(0.55, "rgba(255, 179, 198, 0.55)");
  grad.addColorStop(1, "rgba(255, 179, 198, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = "#fff6f8";
  ctx.strokeStyle = "rgba(255, 179, 198, 0.7)";
  ctx.lineWidth = 1.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (let a = 0; a < 5; a++) {
    const angle = (a * (Math.PI * 2)) / 5 - Math.PI / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(r * 0.35, -r * 0.3, r * 0.85, -r * 0.6, 0, -r);
    ctx.bezierCurveTo(-r * 0.85, -r * 0.6, -r * 0.35, -r * 0.3, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = "#d6412c";
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();

  return c;
}

/* ------------------------------------------------------------------ */
/* Ink ribbon geometry — abstract calligraphic H-shaped sculpture     */
/* ------------------------------------------------------------------ */

function createRibbonGeometry() {
  const controls = [
    new THREE.Vector3(-3.4, 2.6, 0),
    new THREE.Vector3(-3.4, -2.2, 0.4),
    new THREE.Vector3(-1.6, -2.2, -0.2),
    new THREE.Vector3(-1.0, 0.2, 0.6),
    new THREE.Vector3(1.0, 0.2, -0.6),
    new THREE.Vector3(1.6, -2.2, 0.2),
    new THREE.Vector3(3.4, -2.2, -0.4),
    new THREE.Vector3(3.4, 2.6, 0.4),
    new THREE.Vector3(2.2, 1.4, -0.3),
    new THREE.Vector3(0.6, 0.6, 0.8),
  ];

  const curve = new THREE.CatmullRomCurve3(controls);
  curve.curveType = "catmullrom";
  curve.tension = 0.5;

  const tubularSegments = 120;
  const radialSegments = 10;
  const ribbonWidth = 1.1;

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const tmp = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const binormal = new THREE.Vector3();
  const pos = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const worldUp = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, pos);
    curve.getTangentAt(t, tangent);

    // Build a rolling frame: normal ⟂ tangent, avoiding singularities.
    tmp.copy(worldUp);
    if (Math.abs(tangent.dot(worldUp)) > 0.99) tmp.set(0, 0, 1);
    normal.copy(tangent).cross(tmp).normalize();
    binormal.copy(tangent).cross(normal).normalize();

    const pressure = Math.sin(t * Math.PI);
    const width = pressure * ribbonWidth;
    const thickness = 0.08 + 0.04 * Math.sin(t * Math.PI * 3);

    for (let j = 0; j <= radialSegments; j++) {
      const jt = j / radialSegments;
      const v = (jt - 0.5) * 2;

      tmp.copy(normal).multiplyScalar(v * width);
      tmp.addScaledVector(binormal, v * thickness * 0.35);
      const p = pos.clone().add(tmp);

      positions.push(p.x, p.y, p.z);
      normals.push(normal.x, normal.y, normal.z);
      uvs.push(t, jt);
    }
  }

  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * (radialSegments + 1) + j;
      const b = i * (radialSegments + 1) + j + 1;
      const c = (i + 1) * (radialSegments + 1) + j + 1;
      const d = (i + 1) * (radialSegments + 1) + j;
      indices.push(a, b, d, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/* ------------------------------------------------------------------ */
/* R3F Components                                                     */
/* ------------------------------------------------------------------ */

function InkRibbon({ introDone }: { introDone: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const geometry = useMemo(() => createRibbonGeometry(), []);
  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#0b0a0e",
        metalness: 0.35,
        roughness: 0.18,
        clearcoat: 1.0,
        clearcoatRoughness: 0.12,
        iridescence: 1.0,
        iridescenceIOR: 1.9,
        iridescenceThicknessRange: [120, 700],
        side: THREE.DoubleSide,
      }),
    []
  );
  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      castShadow
      receiveShadow
      rotation={[-0.35, 0.15, 0]}
      scale={introDone ? 1 : 0.01}
    />
  );
}

function SakuraPoints({ introDone }: { introDone: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);
  const count = introDone ? 110 : 0;
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const angles = new Float32Array(count);
  const offsets = new Float32Array(count);

  const rand = (a: number, b: number) => a + Math.random() * (b - a);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = rand(-9, 9);
    positions[i * 3 + 1] = rand(-6, 8);
    positions[i * 3 + 2] = rand(-6, 6);
    sizes[i] = rand(0.06, 0.18);
    angles[i] = rand(0, Math.PI * 2);
    offsets[i] = rand(0, Math.PI * 4);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("angle", new THREE.BufferAttribute(angles, 1));
  geometry.setAttribute("offset", new THREE.BufferAttribute(offsets, 1));

  const sakuraCanvas = makeSakuraCanvas();
  const sakuraTexture = new THREE.CanvasTexture(sakuraCanvas);

  const material = new THREE.PointsMaterial({
    map: sakuraTexture,
    transparent: true,
    opacity: 0.85,
    sizeAttenuation: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geometry, material);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const time = state.clock.elapsedTime;
    const posAttr = geometry.attributes.position as THREE.BufferAttribute;
    const wind = Math.sin(time * 0.7) * 0.015;
    const sway = Math.cos(time * 0.5) * 0.008;

    for (let i = 0; i < count; i++) {
      let x = posAttr.getX(i);
      let y = posAttr.getY(i);
      let z = posAttr.getZ(i);

      y -= 0.012 + sizes[i] * 0.006;
      x += wind + Math.sin(time + offsets[i]) * sway * 0.5;
      z += Math.cos(time * 0.6 + offsets[i]) * 0.006;
      angles[i] += 0.5;

      if (y < -7.5) {
        y = 8.5;
        x = rand(-9, 9);
        z = rand(-6, 6);
      }

      posAttr.setXYZ(i, x, y, z);
    }
    posAttr.needsUpdate = true;
  });

  return (
    <primitive
      ref={pointsRef as unknown as React.Ref<THREE.Object3D>}
      object={points}
    />
  );
}

function CursorLight({ mouse }: { mouse: THREE.Vector2 }) {
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame(() => {
    if (!lightRef.current) return;
    const targetX = mouse.x * 6;
    const targetY = -mouse.y * 4;
    lightRef.current.position.x = lerp(lightRef.current.position.x, targetX, 0.08);
    lightRef.current.position.y = lerp(lightRef.current.position.y, targetY, 0.08);
    lightRef.current.position.z = lerp(
      lightRef.current.position.z,
      3 + Math.abs(mouse.y) * 2,
      0.06
    );
  });

  return (
    <pointLight
      ref={lightRef}
      color="#ffb3c6"
      intensity={2.5}
      distance={14}
      decay={1.5}
      position={[0, 0, 4]}
      castShadow
    />
  );
}

function RibbonGlow() {
  return (
    <spotLight
      color="#7fa3ff"
      intensity={3}
      distance={20}
      angle={0.6}
      penumbra={1}
      position={[-4, 4, 6]}
      lookAt={[0, 0, 0]}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Main canvas                                                        */
/* ------------------------------------------------------------------ */

export function HeroCanvas({ introDone, ready }: { introDone: boolean; ready: boolean }) {
  const mouse = useRef(new THREE.Vector2(0, 0));

  const onPointerMove = useCallback((e: PointerEvent) => {
    mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }, []);

  useEffect(() => {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [onPointerMove]);

  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <Canvas
      camera={{ position: [0, 0, 7], fov: 45 }}
      shadows
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false,
      }}
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        zIndex: 0,
        pointerEvents: "auto",
      }}
    >
      <PerspectiveCamera position={[0, 0, 7]} fov={45} makeDefault />
      <ambientLight intensity={0.35} color="#f1ebe0" />
      <hemisphereLight intensity={0.6} color="#1a1410" groundColor="#0b0a0e" />
      <CursorLight mouse={mouse.current} />
      <RibbonGlow />

      <InkRibbon introDone={introDone} />

      <Environment preset="night" />
      <Effects />

      {!reduced && <OrbitControls enablePan={false} enableZoom={false} autoRotate={false} />}
    </Canvas>
  );
}
