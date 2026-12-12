import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CandleSystem, type CandleData } from './CandleSystem';

interface Cake3DProps {
  candles: CandleData[];
  celebrating: boolean;
  isSoftwareGl: boolean;
  onExtinguishOne: (id: number) => void;
}

function createFrostingTexture(primary: string, highlight: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, highlight);
  grad.addColorStop(0.5, primary);
  grad.addColorStop(1, primary);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 16) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= 256; x += 16) {
      const py = y + Math.sin((x / 256) * Math.PI * 4) * 3;
      if (x === 0) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 96);
  grad.addColorStop(0, 'rgba(6, 4, 18, 0.65)');
  grad.addColorStop(0.55, 'rgba(12, 8, 30, 0.24)');
  grad.addColorStop(1, 'rgba(12, 8, 30, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

function SceneEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
}

/**
 * Keeps the entire 3-tier cake + pedestal + full candle flames framed cleanly
 * across mobile portrait, tablet, laptop, and desktop viewports without clipping.
 */
function ResponsiveCameraRig({
  isSoftwareGl,
  celebrating,
}: {
  isSoftwareGl: boolean;
  celebrating: boolean;
}) {
  const { camera, size } = useThree();
  const initializedRef = useRef(false);
  const lastDistRef = useRef(6.8);
  const userInteractedRef = useRef(false);
  const targetVec = useMemo(() => new THREE.Vector3(0, 0.32, 0), []);

  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const aspect = Math.max(0.55, size.width / Math.max(1, size.height));
    const vFovRad = THREE.MathUtils.degToRad(persp.fov);
    const tanHalfV = Math.tan(vFovRad / 2);

    const distForHeight = 2.28 / tanHalfV;
    const distForWidth = 2.22 / (tanHalfV * aspect);
    const idealDist = Math.max(6.4, distForHeight, distForWidth);

    if (!initializedRef.current) {
      persp.position.set(0, 1.38, idealDist);
      persp.lookAt(targetVec);
      persp.updateProjectionMatrix();
      initializedRef.current = true;
      lastDistRef.current = idealDist;
    } else if (Math.abs(idealDist - lastDistRef.current) > 0.25) {
      const dir = persp.position.clone().sub(targetVec).normalize();
      persp.position.copy(targetVec.clone().addScaledVector(dir, idealDist));
      persp.updateProjectionMatrix();
      lastDistRef.current = idealDist;
    }
  }, [camera, size.width, size.height, targetVec]);

  useFrame((_, delta) => {
    if (!celebrating || userInteractedRef.current) return;
    const dt = Math.min(delta, 0.05);
    const targetDist = lastDistRef.current * 1.07;
    const currentDist = camera.position.distanceTo(targetVec);
    if (Math.abs(targetDist - currentDist) > 0.02) {
      const nextDist = THREE.MathUtils.damp(currentDist, targetDist, 2.2, dt);
      const dir = camera.position.clone().sub(targetVec).normalize();
      camera.position.copy(targetVec.clone().addScaledVector(dir, nextDist));
    }
  });

  return (
    <OrbitControls
      target={[0, 0.32, 0]}
      enablePan={false}
      enableZoom={true}
      minDistance={4.8}
      maxDistance={10.5}
      minPolarAngle={Math.PI / 5}
      maxPolarAngle={Math.PI / 2.08}
      enableDamping={!isSoftwareGl}
      dampingFactor={0.06}
      onStart={() => {
        userInteractedRef.current = true;
      }}
    />
  );
}

interface RingInstancesProps {
  radius: number;
  y: number;
  count: number;
  size: number;
  color: string;
  metalness?: number;
  roughness?: number;
}

function RingInstances({
  radius,
  y,
  count,
  size,
  color,
  metalness = 0.25,
  roughness = 0.22,
}: RingInstancesProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [radius, y, count]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow>
      <sphereGeometry args={[size, 14, 14]} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
    </instancedMesh>
  );
}

function CelebrationBurst3D({ active }: { active: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 48;

  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const speed = 1.2 + (i % 5) * 0.35;
        return {
          vx: Math.cos(angle) * speed,
          vy: 2.2 + (i % 4) * 0.65,
          vz: Math.sin(angle) * speed,
          rotSpeed: 2 + (i % 3),
          color: ['#fde68a', '#f472b6', '#c084fc', '#fb7185', '#fef08a'][i % 5],
        };
      }),
    [],
  );

  const elapsedRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const c = new THREE.Color();
    particles.forEach((p, i) => {
      c.set(p.color);
      mesh.setColorAt(i, c);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    elapsedRef.current = 0;
  }, [active, particles]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    if (!active) {
      mesh.visible = false;
      return;
    }

    mesh.visible = true;
    elapsedRef.current += Math.min(delta, 0.05);
    const t = elapsedRef.current;

    for (let i = 0; i < count; i++) {
      const p = particles[i];
      const y = 1.75 + p.vy * t - 2.2 * t * t;
      const scale = y < -1.4 ? 0 : Math.max(0, 1 - t * 0.32);
      dummy.position.set(p.vx * t, Math.max(-1.4, y), p.vz * t);
      dummy.rotation.set(t * p.rotSpeed, t * p.rotSpeed * 0.7, t * 1.4);
      dummy.scale.set(scale * 0.09, scale * 0.055, scale * 0.02);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.35} metalness={0.4} />
    </instancedMesh>
  );
}

export function Cake3D({
  candles,
  celebrating,
  isSoftwareGl,
  onExtinguishOne,
}: Cake3DProps) {
  const cakeGroupRef = useRef<THREE.Group>(null);

  // Turned pedestal LatheGeometry with elegant visible stem and wide plate rim
  const pedestalGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.84, 0),
      new THREE.Vector2(0.82, 0.09),
      new THREE.Vector2(0.5, 0.16),
      new THREE.Vector2(0.24, 0.28),
      new THREE.Vector2(0.21, 0.62),
      new THREE.Vector2(0.32, 0.76),
      new THREE.Vector2(1.88, 0.84),
      new THREE.Vector2(1.94, 0.92),
      new THREE.Vector2(1.9, 0.97),
      new THREE.Vector2(0, 0.95),
    ];
    return new THREE.LatheGeometry(pts, 48);
  }, []);

  const tier1Tex = useMemo(() => createFrostingTexture('#e85d88', '#f9a8c4'), []);
  const tier2Tex = useMemo(() => createFrostingTexture('#c084fc', '#e9d5ff'), []);
  const tier3Tex = useMemo(() => createFrostingTexture('#f472b6', '#fbcfe8'), []);
  const shadowTex = useMemo(() => createContactShadowTexture(), []);

  useFrame((state) => {
    if (!cakeGroupRef.current) return;
    const t = state.clock.getElapsedTime();
    cakeGroupRef.current.rotation.y = Math.sin(t * 0.22) * 0.28;
  });

  // Centered vertical stack so pedestal (-1.52) to candle flame tips (+2.10) centers around Y = +0.32
  const baseOffset = -1.52;
  const plateTopY = baseOffset + 0.95;
  const tier1H = 0.7;
  const tier1CenterY = plateTopY + tier1H / 2;
  const tier1TopY = plateTopY + tier1H;

  const tier2H = 0.62;
  const tier2CenterY = tier1TopY + tier2H / 2;
  const tier2TopY = tier1TopY + tier2H;

  const tier3H = 0.54;
  const tier3CenterY = tier2TopY + tier3H / 2;
  const tier3TopY = tier2TopY + tier3H;

  return (
    <>
      <SceneEnvironment />
      <ResponsiveCameraRig isSoftwareGl={isSoftwareGl} celebrating={celebrating} />

      {/* Three-Point Lighting */}
      <hemisphereLight args={['#c4b5fd', '#2e1065', 0.85]} />
      <directionalLight
        position={[4.5, 6.5, 4.5]}
        intensity={1.65}
        color="#fff1d6"
        castShadow={!isSoftwareGl}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[-4.5, 3.2, -3.5]} intensity={0.9} color="#f472b6" />

      <group ref={cakeGroupRef}>
        {/* Circular Ground Contact Shadow (no square edges) */}
        <mesh position={[0, baseOffset + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[2.1, 48]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>

        {/* Porcelain Pedestal */}
        <mesh geometry={pedestalGeo} position={[0, baseOffset, 0]} receiveShadow castShadow>
          <meshPhysicalMaterial
            color="#fdf4e7"
            roughness={0.22}
            metalness={0.06}
            clearcoat={0.75}
            clearcoatRoughness={0.15}
          />
        </mesh>

        {/* Gold Pedestal Rim Ring */}
        <mesh position={[0, plateTopY - 0.025, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.91, 0.028, 12, 56]} />
          <meshStandardMaterial color="#f5d076" metalness={0.92} roughness={0.18} />
        </mesh>

        {/* TIER 1: Rose Pink */}
        <mesh position={[0, tier1CenterY, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.54, 1.58, tier1H, 48]} />
          <meshStandardMaterial map={tier1Tex} roughness={0.55} metalness={0.02} />
        </mesh>
        <mesh position={[0, plateTopY + 0.04, 0]}>
          <cylinderGeometry args={[1.6, 1.61, 0.075, 48]} />
          <meshStandardMaterial color="#f5d076" metalness={0.92} roughness={0.2} />
        </mesh>
        <RingInstances radius={1.58} y={plateTopY + 0.11} count={32} size={0.072} color="#fff7ed" roughness={0.45} />
        <RingInstances radius={1.55} y={tier1TopY - 0.03} count={28} size={0.052} color="#fef3c7" metalness={0.25} roughness={0.2} />
        <RingInstances radius={1.57} y={tier1CenterY} count={16} size={0.04} color="#f5d076" metalness={0.9} roughness={0.18} />

        {/* TIER 2: Lavender Velvet */}
        <mesh position={[0, tier2CenterY, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.14, 1.18, tier2H, 48]} />
          <meshStandardMaterial map={tier2Tex} roughness={0.52} metalness={0.03} />
        </mesh>
        <mesh position={[0, tier1TopY + 0.035, 0]}>
          <cylinderGeometry args={[1.2, 1.21, 0.07, 48]} />
          <meshStandardMaterial color="#f5d076" metalness={0.92} roughness={0.2} />
        </mesh>
        <RingInstances radius={1.18} y={tier1TopY + 0.095} count={24} size={0.062} color="#fdf2f8" roughness={0.4} />
        <RingInstances radius={1.15} y={tier2TopY - 0.03} count={22} size={0.046} color="#fde68a" metalness={0.78} roughness={0.2} />
        <RingInstances radius={1.17} y={tier2CenterY} count={14} size={0.036} color="#fffbeb" metalness={0.15} roughness={0.16} />

        {/* TIER 3: Blush Crown */}
        <mesh position={[0, tier3CenterY, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.76, 0.8, tier3H, 48]} />
          <meshStandardMaterial map={tier3Tex} roughness={0.5} metalness={0.02} />
        </mesh>
        <mesh position={[0, tier2TopY + 0.03, 0]}>
          <cylinderGeometry args={[0.82, 0.83, 0.06, 48]} />
          <meshStandardMaterial color="#f5d076" metalness={0.92} roughness={0.2} />
        </mesh>
        <RingInstances radius={0.71} y={tier3TopY + 0.02} count={16} size={0.068} color="#fff7ed" roughness={0.42} />
        <RingInstances radius={0.71} y={tier3TopY + 0.07} count={16} size={0.026} color="#f5d076" metalness={0.88} roughness={0.2} />

        {/* Candles & Animated Flames */}
        <CandleSystem
          candles={candles}
          baseY={tier3TopY}
          onExtinguishOne={onExtinguishOne}
        />

        {/* 3D Celebration Confetti Burst */}
        <CelebrationBurst3D active={celebrating} />
      </group>
    </>
  );
}
