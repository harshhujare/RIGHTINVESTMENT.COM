'use client';

import { Component, Suspense, useEffect, useRef, type ReactNode } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const FRONT_TEXTURE = '/images/coin/logo-front.webp';
const BACK_TEXTURE = '/images/coin/coin-back.webp';

/** Seconds for one full turn around the Y axis. */
const SECONDS_PER_TURN = 8;
const RADIUS = 1;
/** Real ₹10 coin: 27 mm wide, ~2 mm thick. */
const THICKNESS = 0.14;
const SEGMENTS = 96;
const EDGE_COLOR = '#c9a54c';

/** Soft studio reflections so the metal edge and coin face catch light. */
function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const envMap = pmrem.fromScene(room, 0.04).texture;
    scene.environment = envMap;
    return () => {
      scene.environment = null;
      envMap.dispose();
      room.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function Coin({ onReady }: { onReady?: () => void }) {
  const group = useRef<THREE.Group>(null);
  const gl = useThree((s) => s.gl);
  const [front, back] = useLoader(THREE.TextureLoader, [FRONT_TEXTURE, BACK_TEXTURE]);

  useEffect(() => {
    const anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    for (const tex of [front, back]) {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = anisotropy;
      tex.needsUpdate = true;
    }
    onReady?.();
  }, [front, back, gl, onReady]);

  useFrame((_, delta) => {
    if (!group.current) return;
    // Clamp delta so returning to a background tab doesn't cause a jump.
    group.current.rotation.y += Math.min(delta, 0.1) * ((Math.PI * 2) / SECONDS_PER_TURN);
  });

  return (
    <group ref={group}>
      {/* Coin edge (open cylinder, axis along Z) */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[RADIUS, RADIUS, THICKNESS, SEGMENTS, 1, true]} />
        <meshStandardMaterial color={EDGE_COLOR} metalness={0.9} roughness={0.32} />
      </mesh>

      {/* Front face: Right Investment logo */}
      <mesh position={[0, 0, THICKNESS / 2]}>
        <circleGeometry args={[RADIUS, SEGMENTS]} />
        <meshStandardMaterial map={front} metalness={0} roughness={0.55} envMapIntensity={0.6} />
      </mesh>

      {/* Back face: ₹10 coin (rotated so it reads correctly from behind) */}
      <mesh position={[0, 0, -THICKNESS / 2]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[RADIUS, SEGMENTS]} />
        <meshStandardMaterial map={back} metalness={0.35} roughness={0.4} envMapIntensity={1} />
      </mesh>
    </group>
  );
}

class CoinErrorBoundary extends Component<
  { onError?: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError?.();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function CoinLogo3D({
  active = true,
  onReady,
  onError,
  className,
}: {
  /** When false, the render loop is paused (e.g. scrolled off-screen). */
  active?: boolean;
  onReady?: () => void;
  onError?: () => void;
  className?: string;
}) {
  return (
    <CoinErrorBoundary onError={onError}>
      <Canvas
        className={className}
        aria-hidden="true"
        frameloop={active ? 'always' : 'never'}
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
        camera={{ fov: 20, position: [0, 0, 6.4], near: 0.1, far: 20 }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
          gl.domElement.addEventListener('webglcontextlost', () => onError?.(), { once: true });
        }}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <ambientLight intensity={0.55} />
        <directionalLight position={[2, 3, 5]} intensity={1.6} />
        <directionalLight position={[-3, -1, -4]} intensity={0.9} />
        <StudioEnvironment />
        <Suspense fallback={null}>
          <Coin onReady={onReady} />
        </Suspense>
      </Canvas>
    </CoinErrorBoundary>
  );
}
