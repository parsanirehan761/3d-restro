import { Canvas, useFrame } from '@react-three/fiber';
import { Float, ContactShadows, Environment, useTexture } from '@react-three/drei';
import { Component, type ReactNode, useRef, useMemo, useState, useEffect } from 'react';
import * as THREE from 'three';

class SceneErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function BurgerFallback({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center ${className}`} aria-hidden>
      <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-lime-neon/30 bg-ink-2/70 shadow-neon">
        <svg viewBox="0 0 120 120" className="h-44 w-44 animate-floaty" fill="none">
          <path d="M22 50c0-18 17-30 38-30s38 12 38 30H22z" fill="#e8a33d" />
          <circle cx="42" cy="36" r="2.2" fill="#f7ecd8" />
          <circle cx="58" cy="30" r="2.2" fill="#f7ecd8" />
          <circle cx="74" cy="37" r="2.2" fill="#f7ecd8" />
          <path d="M18 55h84c0 6-7 8-14 5s-14 5-28 0-16 5-28 0-14-1-14-5z" fill="#5fae3a" />
          <rect x="20" y="61" width="80" height="7" rx="3.5" fill="#f6b73c" />
          <rect x="20" y="69" width="80" height="12" rx="6" fill="#6b3f23" />
          <path d="M24 83h72c0 12-16 19-36 19s-36-7-36-19z" fill="#e0962f" />
        </svg>
      </div>
    </div>
  );
}

function useMouseParallax() {
  const [target, setTarget] = useState<[number, number]>([0, 0]);
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      setTarget([(e.clientX / window.innerWidth - 0.5) * 2, (e.clientY / window.innerHeight - 0.5) * 2]);
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
  return target;
}

function BunTop() {
  const geo = useMemo(() => new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), []);
  const seeds = useMemo(
    () =>
      Array.from({ length: 22 }, () => {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.35;
        return {
          pos: [
            Math.sin(phi) * Math.cos(theta) * 0.92,
            Math.cos(phi) * 0.92 + 0.02,
            Math.sin(phi) * Math.sin(theta) * 0.92,
          ] as [number, number, number],
          rot: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI] as [number, number, number],
          scale: 0.045 + Math.random() * 0.03,
        };
      }),
    []
  );
  return (
    <group>
      <mesh geometry={geo} castShadow>
        <meshStandardMaterial color="#e8a33d" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1, 48]} />
        <meshStandardMaterial color="#d4932f" roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
      {seeds.map((s, i) => (
        <mesh key={i} position={s.pos} rotation={s.rot} scale={s.scale}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshStandardMaterial color="#f7ecd8" roughness={0.35} />
        </mesh>
      ))}
    </group>
  );
}

function BunBottom() {
  return (
    <group>
      <mesh position={[0, -0.3, 0]} castShadow>
        <cylinderGeometry args={[1, 0.92, 0.6, 48]} />
        <meshStandardMaterial color="#e0962f" roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.92, 48]} />
        <meshStandardMaterial color="#c98227" roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Patty() {
  return (
    <mesh castShadow>
      <cylinderGeometry args={[0.98, 0.94, 0.22, 48]} />
      <meshStandardMaterial color="#6b3f23" roughness={0.85} />
    </mesh>
  );
}

function Cheese() {
  const rot = useMemo(() => Math.random() * Math.PI, []);
  return (
    <mesh rotation={[0, rot, 0]} castShadow>
      <boxGeometry args={[1.9, 0.06, 1.9]} />
      <meshStandardMaterial color="#f6b73c" roughness={0.3} metalness={0.05} />
    </mesh>
  );
}

function Lettuce() {
  const ruffles = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return { pos: [Math.cos(a) * 0.8, 0, Math.sin(a) * 0.8] as [number, number, number], rot: [0, -a, 0] as [number, number, number] };
      }),
    []
  );
  return (
    <group>
      <mesh castShadow>
        <cylinderGeometry args={[0.95, 0.95, 0.08, 48]} />
        <meshStandardMaterial color="#5fae3a" roughness={0.7} />
      </mesh>
      {ruffles.map((r, i) => (
        <mesh key={i} position={r.pos} rotation={r.rot} castShadow>
          <sphereGeometry args={[0.3, 12, 8]} />
          <meshStandardMaterial color={i % 2 ? '#6fc243' : '#4d9a2e'} roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

function Tomato() {
  return (
    <group>
      {[0.5, -0.5].map((x, i) => (
        <mesh key={i} position={[x, 0, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.1, 32]} />
          <meshStandardMaterial color="#e03e2d" roughness={0.35} />
        </mesh>
      ))}
    </group>
  );
}

function Sauce() {
  const blobs = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2;
        return { pos: [Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55] as [number, number, number], s: 0.16 + (i % 3) * 0.04 };
      }),
    []
  );
  return (
    <group>
      <mesh>
        <cylinderGeometry args={[0.85, 0.85, 0.05, 32]} />
        <meshStandardMaterial color="#c4441c" roughness={0.25} />
      </mesh>
      {blobs.map((b, i) => (
        <mesh key={i} position={b.pos} scale={[b.s, 0.04, b.s]}>
          <sphereGeometry args={[1, 16, 8]} />
          <meshStandardMaterial color="#c4441c" roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

const LAYERS = [
  { y: 1.9, Comp: BunTop, speed: 0.5 },
  { y: 1.15, Comp: Lettuce, speed: 0.7 },
  { y: 0.8, Comp: Tomato, speed: 0.85 },
  { y: 0.45, Comp: Cheese, speed: 0.6 },
  { y: 0.1, Comp: Patty, speed: 0.75 },
  { y: -0.25, Comp: Sauce, speed: 0.65 },
  { y: -0.75, Comp: BunBottom, speed: 0.5 },
];

function Burger({ exploded }: { exploded: boolean }) {
  const group = useRef<THREE.Group>(null);
  const mouse = useMouseParallax();
  const progress = useRef(0);

  useFrame((state, delta) => {
    if (!group.current) return;
    progress.current = THREE.MathUtils.damp(progress.current, exploded ? 1 : 0, 2.5, delta);
    group.current.rotation.y += delta * 0.35;
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.08;
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, mouse[1] * 0.12, 0.05);
    group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, mouse[0] * 0.08, 0.05);
    group.current.children.forEach((child, i) => {
      const layer = LAYERS[i];
      if (!layer) return;
      const offset = progress.current * (0.55 + layer.speed * 1.6) * Math.sign(layer.y || 1);
      child.position.y = THREE.MathUtils.damp(child.position.y, layer.y + offset * Math.abs(layer.y + 1) * 0.55 + progress.current * layer.speed * 0.9, 3, delta);
    });
  });

  return (
    <group ref={group} scale={1.15}>
      {LAYERS.map(({ y, Comp }, i) => (
        <group key={i} position={[0, y, 0]}>
          <Comp />
        </group>
      ))}
    </group>
  );
}

function BurgerArtwork({ visible }: { visible: boolean }) {
  const texture = useTexture('/images/exploded-veg-burger.png');
  const mesh = useRef<THREE.Mesh>(null);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          artwork: { value: texture },
          opacity: { value: 0 },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D artwork;
          uniform float opacity;
          varying vec2 vUv;
          void main() {
            vec4 color = texture2D(artwork, vUv);
            float brightness = max(max(color.r, color.g), color.b);
            float cutout = smoothstep(0.015, 0.2, brightness);
            gl_FragColor = vec4(color.rgb, cutout * opacity);
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [texture],
  );

  useFrame((state, delta) => {
    if (!mesh.current) return;
    const targetOpacity = visible ? 0.94 : 0;
    material.uniforms.opacity.value = THREE.MathUtils.damp(
      material.uniforms.opacity.value,
      targetOpacity,
      3,
      delta,
    );
    mesh.current.position.x = THREE.MathUtils.damp(
      mesh.current.position.x,
      visible ? 1.25 : 2.45,
      2.5,
      delta,
    );
    mesh.current.position.y = Math.sin(state.clock.elapsedTime * 0.75) * 0.08;
    mesh.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.08;
  });

  useEffect(() => () => material.dispose(), [material]);

  return (
    <mesh ref={mesh} position={[2.45, 0, -0.7]} scale={1.7} material={material} renderOrder={1}>
      <planeGeometry args={[1.45, 1.45]} />
    </mesh>
  );
}

export default function BurgerScene({ exploded = false, className = '' }: { exploded?: boolean; className?: string }) {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  if (reduced) {
    return <BurgerFallback className={className} />;
  }

  return (
    <SceneErrorBoundary fallback={<BurgerFallback className={className} />}>
      <div className={className} aria-hidden>
        <Canvas
          shadows
          dpr={[1, 1.8]}
          camera={{ position: [0, 1.2, 5.4], fov: 42 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={0.35} />
          <directionalLight position={[4, 6, 4]} intensity={1.4} castShadow />
          <pointLight position={[-4, 2, -2]} intensity={12} color="#a3ff12" />
          <pointLight position={[0, -2, 3]} intensity={6} color="#ffffff" />
          <Float speed={1.2} rotationIntensity={0.15} floatIntensity={0.4}>
            <Burger exploded={exploded} />
          </Float>
          <BurgerArtwork visible={exploded} />
          <ContactShadows position={[0, -2.4, 0]} opacity={0.55} scale={9} blur={2.6} far={4} color="#000000" />
          <Environment preset="city" />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
