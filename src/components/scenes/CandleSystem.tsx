import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface CandleData {
  id: number;
  x: number;
  z: number;
  height: number;
  color: string;
  lit: boolean;
}

interface CandleSystemProps {
  candles: CandleData[];
  baseY: number;
  onExtinguishOne: (id: number) => void;
}

function createStripeTexture(baseColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = 'rgba(255, 250, 235, 0.72)';
  for (let i = -128; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 14, 0);
    ctx.lineTo(i + 142, 128);
    ctx.lineTo(i + 128, 128);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createFlameGeometry(): THREE.LatheGeometry {
  const points = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.06, 0.035),
    new THREE.Vector2(0.078, 0.1),
    new THREE.Vector2(0.052, 0.19),
    new THREE.Vector2(0.02, 0.27),
    new THREE.Vector2(0, 0.33),
  ];
  return new THREE.LatheGeometry(points, 18);
}

interface SingleCandleProps {
  candle: CandleData;
  baseY: number;
  flameGeo: THREE.LatheGeometry;
  onExtinguish: (id: number) => void;
}

function SingleCandle({ candle, baseY, flameGeo, onExtinguish }: SingleCandleProps) {
  const outerFlameRef = useRef<THREE.Mesh>(null);
  const innerFlameRef = useRef<THREE.Mesh>(null);
  const glowHaloRef = useRef<THREE.Mesh>(null);
  const smokeGroupRef = useRef<THREE.Group>(null);
  const flameScaleRef = useRef(candle.lit ? 1 : 0);
  const smokeAgeRef = useRef(0);
  const wasLitRef = useRef(candle.lit);

  const stripeTex = useMemo(() => createStripeTexture(candle.color), [candle.color]);

  const smokeOffsets = useMemo(
    () => [
      { phase: 0, driftX: 0.03, speed: 0.45 },
      { phase: 0.35, driftX: -0.025, speed: 0.38 },
      { phase: 0.7, driftX: 0.02, speed: 0.52 },
      { phase: 1.05, driftX: -0.015, speed: 0.42 },
    ],
    [],
  );

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    if (wasLitRef.current && !candle.lit) {
      smokeAgeRef.current = 0.001;
    }
    wasLitRef.current = candle.lit;

    const targetScale = candle.lit ? 1 : 0;
    flameScaleRef.current = THREE.MathUtils.damp(flameScaleRef.current, targetScale, 12, dt);

    if (outerFlameRef.current && innerFlameRef.current) {
      const flicker =
        1 +
        Math.sin(t * 14 + candle.id * 2.1) * 0.08 +
        Math.cos(t * 23 + candle.id * 1.4) * 0.05;
      const swayX = Math.sin(t * 7 + candle.id) * 0.09;
      const swayZ = Math.cos(t * 6 + candle.id * 1.7) * 0.07;

      const s = flameScaleRef.current;
      outerFlameRef.current.visible = s > 0.02;
      innerFlameRef.current.visible = s > 0.02;

      outerFlameRef.current.scale.set(s, s * flicker, s);
      outerFlameRef.current.rotation.set(swayX, 0, swayZ);

      innerFlameRef.current.scale.set(s * 0.62, s * 0.68 * flicker, s * 0.62);
      innerFlameRef.current.rotation.set(swayX * 0.8, 0, swayZ * 0.8);

      if (glowHaloRef.current) {
        glowHaloRef.current.visible = s > 0.02;
        glowHaloRef.current.scale.setScalar(s * (0.95 + flicker * 0.1));
      }
    }

    if (smokeGroupRef.current) {
      if (!candle.lit && smokeAgeRef.current > 0 && smokeAgeRef.current < 3.4) {
        smokeAgeRef.current += dt;
        smokeGroupRef.current.visible = true;
        smokeGroupRef.current.children.forEach((child, idx) => {
          const puff = smokeOffsets[idx];
          const age = Math.max(0, smokeAgeRef.current - idx * 0.14);
          const progress = Math.min(1, age / 2.4);
          const mesh = child as THREE.Mesh;
          mesh.position.y = age * puff.speed;
          mesh.position.x = Math.sin(age * 4 + puff.phase) * 0.045 + puff.driftX * age;
          mesh.position.z = Math.cos(age * 3.2 + puff.phase) * 0.03;
          const pScale = 0.035 + progress * 0.09;
          mesh.scale.setScalar(pScale);
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.opacity = Math.max(0, (1 - progress) * 0.42);
        });
      } else {
        smokeGroupRef.current.visible = false;
      }
    }
  });

  const holderY = baseY + 0.025;
  const waxCenterY = baseY + 0.04 + candle.height / 2;
  const wickY = baseY + 0.04 + candle.height + 0.035;
  const flameY = wickY + 0.015;

  return (
    <group position={[candle.x, 0, candle.z]}>
      {/* Brass/Gold Candle Holder Cup */}
      <mesh position={[0, holderY, 0]} castShadow>
        <cylinderGeometry args={[0.068, 0.082, 0.05, 20]} />
        <meshStandardMaterial color="#f5d076" metalness={0.88} roughness={0.2} />
      </mesh>

      {/* Wax Body */}
      <mesh position={[0, waxCenterY, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.048, 0.052, candle.height, 24]} />
        <meshStandardMaterial map={stripeTex} roughness={0.38} metalness={0.05} />
      </mesh>

      {/* Dark Wick */}
      <mesh position={[0, wickY, 0]}>
        <cylinderGeometry args={[0.008, 0.01, 0.07, 10]} />
        <meshStandardMaterial color="#271c19" roughness={0.9} />
      </mesh>

      {/* Animated 3D Flame + Generous Touch Hitbox */}
      <group position={[0, flameY, 0]}>
        {/* Invisible easy-tap hitbox for touchscreens */}
        <mesh
          position={[0, 0.14, 0]}
          onClick={(e) => {
            e.stopPropagation();
            if (candle.lit) onExtinguish(candle.id);
          }}
        >
          <cylinderGeometry args={[0.16, 0.16, 0.42, 10]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {/* Soft warm additive glow aura */}
        <mesh ref={glowHaloRef} position={[0, 0.15, 0]}>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshBasicMaterial
            color="#ffaa33"
            transparent
            opacity={0.28}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        <mesh ref={outerFlameRef} geometry={flameGeo}>
          <meshStandardMaterial
            color="#ffb703"
            emissive="#ff7b00"
            emissiveIntensity={3.2}
            transparent
            opacity={0.92}
            roughness={0.2}
            depthWrite={false}
          />
        </mesh>

        <mesh ref={innerFlameRef} geometry={flameGeo} position={[0, 0.015, 0]}>
          <meshBasicMaterial color="#fffbeb" />
        </mesh>
      </group>

      {/* Smoke Wisps */}
      <group ref={smokeGroupRef} position={[0, wickY + 0.04, 0]} visible={false}>
        {smokeOffsets.map((_, idx) => (
          <mesh key={idx}>
            <sphereGeometry args={[1, 10, 10]} />
            <meshStandardMaterial
              color="#e2e8f0"
              transparent
              opacity={0.35}
              roughness={1}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function CandleSystem({ candles, baseY, onExtinguishOne }: CandleSystemProps) {
  const flameGeo = useMemo(() => createFlameGeometry(), []);
  const lightRef = useRef<THREE.PointLight>(null);

  const litCount = candles.filter((c) => c.lit).length;

  useFrame((state, delta) => {
    if (!lightRef.current) return;
    const t = state.clock.getElapsedTime();
    const flicker = 1 + Math.sin(t * 16) * 0.08 + Math.cos(t * 25) * 0.05;
    const targetIntensity = (litCount / Math.max(1, candles.length)) * 4.2 * flicker;
    lightRef.current.intensity = THREE.MathUtils.damp(
      lightRef.current.intensity,
      targetIntensity,
      8,
      Math.min(delta, 0.05),
    );
  });

  return (
    <group>
      <pointLight
        ref={lightRef}
        position={[0, baseY + 0.95, 0]}
        color="#ffbe6b"
        intensity={4.0}
        distance={8}
        decay={1.8}
      />
      {candles.map((candle) => (
        <SingleCandle
          key={candle.id}
          candle={candle}
          baseY={baseY}
          flameGeo={flameGeo}
          onExtinguish={onExtinguishOne}
        />
      ))}
    </group>
  );
}
