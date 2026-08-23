import { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Line } from '@react-three/drei';
import * as THREE from 'three';
import { GRID_NODES, ENERGY_FLOWS } from '../../data/mockData';

// ─── Types ───────────────────────────────────────────────────────────────────

interface GridNode {
  id: string;
  type: string;
  label: string;
  position: [number, number, number];
  generation: number;
  consumption: number;
  surplus: number;
  price: number;
  reliability: number;
  active: boolean;
}

interface Tooltip {
  node: GridNode;
  screenX: number;
  screenY: number;
}

// ─── Color Map ────────────────────────────────────────────────────────────────

const NODE_COLORS: Record<string, string> = {
  solar:     '#D89B32',
  home:      '#8C8B87',
  battery:   '#587A5A',
  building:  '#9A9890',
  grid:      '#1C1D1B',
  community: '#D89B32',
};

const FLOW_COLORS: Record<string, string> = {
  available: '#D89B32',
  traded:    '#587A5A',
  grid:      '#8C8B87',
  failed:    '#B54A42',
};

// ─── Solar Panel Geometry ─────────────────────────────────────────────────────
function SolarNode({ position, hovered }: { position: [number, number, number]; hovered: boolean }) {
  const s = hovered ? 1.15 : 1;
  return (
    <group position={position} scale={[s, s, s]}>
      {/* Base (flat roof) */}
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[0.38, 0.06, 0.38]} />
        <meshStandardMaterial color="#D4CFC6" roughness={0.8} />
      </mesh>
      {/* Solar panels on roof — angled */}
      {[-0.1, 0.1].map((ox, i) => (
        <mesh key={i} position={[ox, 0.1, 0]} rotation={[-0.2, 0, 0]}>
          <boxGeometry args={[0.14, 0.02, 0.3]} />
          <meshStandardMaterial color="#2A3A5C" roughness={0.3} metalness={0.4} />
        </mesh>
      ))}
      {/* Glow indicator */}
      <mesh position={[0, 0.18, 0]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color="#D89B32" emissive="#D89B32" emissiveIntensity={hovered ? 2 : 0.8} />
      </mesh>
    </group>
  );
}

// ─── Home Geometry ────────────────────────────────────────────────────────────
function HomeNode({ position, hovered }: { position: [number, number, number]; hovered: boolean }) {
  const s = hovered ? 1.12 : 1;
  return (
    <group position={position} scale={[s, s, s]}>
      {/* Body */}
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[0.32, 0.22, 0.28]} />
        <meshStandardMaterial color="#E8E4DC" roughness={0.9} />
      </mesh>
      {/* Roof */}
      <mesh position={[0, 0.27, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.23, 0.14, 4]} />
        <meshStandardMaterial color="#B0A898" roughness={0.85} />
      </mesh>
      {/* Door */}
      <mesh position={[0, 0.06, 0.141]}>
        <boxGeometry args={[0.08, 0.12, 0.01]} />
        <meshStandardMaterial color="#C4907A" roughness={0.9} />
      </mesh>
    </group>
  );
}

// ─── Battery Storage ──────────────────────────────────────────────────────────
function BatteryNode({ position, hovered }: { position: [number, number, number]; hovered: boolean }) {
  const s = hovered ? 1.1 : 1;
  return (
    <group position={position} scale={[s, s, s]}>
      {/* Cabinet stack */}
      {[0, 0.18].map((y, i) => (
        <mesh key={i} position={[0, y + 0.09, 0]}>
          <boxGeometry args={[0.28, 0.16, 0.16]} />
          <meshStandardMaterial color={i === 0 ? '#D0CCC4' : '#C4C0B8'} roughness={0.6} />
        </mesh>
      ))}
      {/* Level indicator strip */}
      <mesh position={[0.145, 0.18, 0]}>
        <boxGeometry args={[0.01, 0.28, 0.06]} />
        <meshStandardMaterial color="#587A5A" emissive="#587A5A" emissiveIntensity={hovered ? 1.5 : 0.5} />
      </mesh>
      {/* Terminal connectors */}
      {[-0.08, 0.08].map((x, i) => (
        <mesh key={i} position={[x, 0.38, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.06, 8]} />
          <meshStandardMaterial color="#8C8B87" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

// ─── Commercial Building ──────────────────────────────────────────────────────
function BuildingNode({ position, hovered }: { position: [number, number, number]; hovered: boolean }) {
  const s = hovered ? 1.08 : 1;
  return (
    <group position={position} scale={[s, s, s]}>
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[0.38, 0.44, 0.3]} />
        <meshStandardMaterial color="#D4D0C8" roughness={0.7} />
      </mesh>
      {/* Windows — grid */}
      {[-0.1, 0, 0.1].map((x) =>
        [0.08, 0.22, 0.34].map((y) => (
          <mesh key={`${x}-${y}`} position={[x, y, 0.152]}>
            <boxGeometry args={[0.06, 0.06, 0.005]} />
            <meshStandardMaterial color="#A8C4D4" opacity={0.7} transparent roughness={0.1} />
          </mesh>
        ))
      )}
      {/* Rooftop equipment */}
      <mesh position={[0.1, 0.46, 0]}>
        <boxGeometry args={[0.12, 0.04, 0.08]} />
        <meshStandardMaterial color="#8C8B87" roughness={0.5} />
      </mesh>
    </group>
  );
}

// ─── Grid Substation ──────────────────────────────────────────────────────────
function GridSubstation({ position, hovered }: { position: [number, number, number]; hovered: boolean }) {
  const s = hovered ? 1.1 : 1;
  return (
    <group position={position} scale={[s, s, s]}>
      {/* Base platform */}
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[0.48, 0.04, 0.42]} />
        <meshStandardMaterial color="#B8B4AC" roughness={0.9} />
      </mesh>
      {/* Transformer units */}
      {[-0.12, 0.12].map((x, i) => (
        <mesh key={i} position={[x, 0.14, 0]}>
          <cylinderGeometry args={[0.08, 0.09, 0.22, 8]} />
          <meshStandardMaterial color="#6C6A64" roughness={0.6} metalness={0.3} />
        </mesh>
      ))}
      {/* Towers */}
      {[-0.18, 0, 0.18].map((x, i) => (
        <mesh key={i} position={[x, 0.28, -0.14]}>
          <cylinderGeometry args={[0.015, 0.02, 0.36, 6]} />
          <meshStandardMaterial color="#4A4A48" roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

// ─── Community Hub ────────────────────────────────────────────────────────────
function CommunityHubNode({ position, hovered }: { position: [number, number, number]; hovered: boolean }) {
  const s = hovered ? 1.1 : 1;
  return (
    <group position={position} scale={[s, s, s]}>
      {/* Main building */}
      <mesh position={[0, 0.18, 0]}>
        <boxGeometry args={[0.52, 0.36, 0.4]} />
        <meshStandardMaterial color="#E0D9CE" roughness={0.75} />
      </mesh>
      {/* Flat roof extension */}
      <mesh position={[0, 0.37, 0]}>
        <boxGeometry args={[0.56, 0.03, 0.44]} />
        <meshStandardMaterial color="#C8C3BA" roughness={0.8} />
      </mesh>
      {/* Solar canopy */}
      <mesh position={[0, 0.42, 0]} rotation={[-0.15, 0, 0]}>
        <boxGeometry args={[0.48, 0.02, 0.36]} />
        <meshStandardMaterial color="#2A3A5C" roughness={0.3} metalness={0.3} />
      </mesh>
    </group>
  );
}

// ─── Energy Flow Particles ────────────────────────────────────────────────────
function FlowPath({ from, to, flowType, rate }: { from: [number,number,number]; to: [number,number,number]; flowType: string; rate: number }) {
  const particleRef = useRef<THREE.Mesh>(null);
  const progressRef = useRef(Math.random());
  const color = FLOW_COLORS[flowType] ?? '#8C8B87';
  const speed = 0.004 + rate * 0.001;

  useFrame(() => {
    if (!particleRef.current) return;
    progressRef.current = (progressRef.current + speed) % 1;
    const t = progressRef.current;
    particleRef.current.position.set(
      from[0] + (to[0] - from[0]) * t,
      from[1] + (to[1] - from[1]) * t + Math.sin(t * Math.PI) * 0.18,
      from[2] + (to[2] - from[2]) * t,
    );
  });

  // Line points for the path
  const linePoints = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      pts.push(new THREE.Vector3(
        from[0] + (to[0] - from[0]) * t,
        from[1] + (to[1] - from[1]) * t + Math.sin(t * Math.PI) * 0.18,
        from[2] + (to[2] - from[2]) * t,
      ));
    }
    return pts;
  }, [from, to]);

  return (
    <group>
      {/* Static path line */}
      <Line
        points={linePoints}
        color={color}
        lineWidth={0.8}
        opacity={0.25}
        transparent
      />
      {/* Moving particle */}
      <mesh ref={particleRef}>
        <sphereGeometry args={[0.025, 6, 6]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.2} />
      </mesh>
    </group>
  );
}

// ─── Ground Plane ─────────────────────────────────────────────────────────────
function GroundPlane() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
      <planeGeometry args={[12, 10]} />
      <meshStandardMaterial color="#ECE9E2" roughness={1} />
    </mesh>
  );
}

// ─── Grid Node Instance ───────────────────────────────────────────────────────
function NodeMesh({
  node,
  onHover,
  onLeave,
  selected,
  onSelect,
}: {
  node: GridNode;
  onHover: (n: GridNode, e: MouseEvent) => void;
  onLeave: () => void;
  selected: boolean;
  onSelect: (n: GridNode) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const pos: [number, number, number] = [node.position[0], 0, node.position[2]];

  const NodeComponent = {
    solar:     SolarNode,
    home:      HomeNode,
    battery:   BatteryNode,
    building:  BuildingNode,
    grid:      GridSubstation,
    community: CommunityHubNode,
  }[node.type] ?? HomeNode;

  return (
    <group
      position={pos}
      onPointerEnter={(e) => {
        e.stopPropagation();
        setHovered(true);
        onHover(node, e.nativeEvent as unknown as MouseEvent);
        document.body.style.cursor = 'pointer';
      }}
      onPointerLeave={() => {
        setHovered(false);
        onLeave();
        document.body.style.cursor = 'auto';
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(node);
      }}
    >
      <NodeComponent position={[0, 0, 0]} hovered={hovered || selected} />

      {/* Selection ring */}
      {selected && (
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.28, 0.32, 32]} />
          <meshStandardMaterial color={NODE_COLORS[node.type] ?? '#D89B32'} opacity={0.6} transparent />
        </mesh>
      )}

      {/* Label below */}
      {/* (Text label skipped to avoid drei font loading complexity — tooltip handles it) */}
    </group>
  );
}

// ─── Scene Camera Auto-focus ──────────────────────────────────────────────────
function CameraFocus({ target }: { target: [number, number, number] | null }) {
  const { camera } = useThree();
  const targetVec = useRef(new THREE.Vector3(0, 3.5, 5));

  useFrame(() => {
    if (target) {
      targetVec.current.set(target[0], target[1] + 2, target[2] + 3);
    } else {
      targetVec.current.set(0, 3.5, 5);
    }
    camera.position.lerp(targetVec.current, 0.04);
    camera.lookAt(target ? target[0] : 0, 0, target ? target[2] : 0);
  });

  return null;
}

// ─── Tooltip HTML Overlay ─────────────────────────────────────────────────────
function NodeTooltip({ tooltip }: { tooltip: Tooltip | null }) {
  if (!tooltip) return null;
  const { node, screenX, screenY } = tooltip;
  return (
    <div
      className="node-tooltip animate-fade-in"
      style={{
        left: Math.min(screenX + 12, window.innerWidth - 200),
        top: Math.min(screenY - 40, window.innerHeight - 200),
      }}
    >
      <div
        style={{
          fontSize: 9,
          fontWeight: 700,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: NODE_COLORS[node.type] ?? 'var(--text-secondary)',
          marginBottom: 6,
        }}
      >
        {node.type.toUpperCase()} · {node.id}
      </div>
      <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text-primary)', marginBottom: 6 }}>
        {node.label}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {node.generation > 0 && <TooltipRow label="Generation" value={`${node.generation.toFixed(2)} kWh`} />}
        {node.consumption > 0 && <TooltipRow label="Consumption" value={`${node.consumption.toFixed(2)} kWh`} />}
        {node.surplus > 0 && <TooltipRow label="Surplus" value={`${node.surplus.toFixed(2)} kWh`} accent />}
        {node.price > 0 && <TooltipRow label="Offer Price" value={`₹${node.price.toFixed(2)}/kWh`} />}
        <TooltipRow label="Reliability" value={`${node.reliability}%`} />
      </div>
    </div>
  );
}

function TooltipRow({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 11 }}>
      <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
      <span style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: accent ? 'var(--solar)' : 'var(--text-primary)' }}>{value}</span>
    </div>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────
export function EnergyGrid3D() {
  const [tooltip, setTooltip] = useState<Tooltip | null>(null);
  const [selected, setSelected] = useState<GridNode | null>(null);
  const nodeMap = useMemo(
    () => Object.fromEntries(GRID_NODES.map(n => [n.id, n.position as [number, number, number]])),
    []
  );

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas
        className="three-canvas"
        camera={{ position: [0, 3.5, 5], fov: 50, near: 0.1, far: 100 }}
        shadows={{ type: THREE.PCFShadowMap }}
        gl={{ antialias: true, alpha: false }}
        style={{ background: '#F4F2ED' }}
      >
        {/* Lighting */}
        <ambientLight intensity={1.2} />
        <directionalLight
          position={[5, 10, 5]}
          intensity={1.8}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          color="#FFF8EE"
        />
        <directionalLight position={[-3, 4, -3]} intensity={0.4} color="#D0E8F0" />
        <hemisphereLight args={['#F4F2ED', '#A8A095', 0.5]} />

        {/* Ground */}
        <GroundPlane />

        {/* Camera Control */}
        <OrbitControls
          enablePan={false}
          minDistance={2.5}
          maxDistance={12}
          maxPolarAngle={Math.PI / 2 - 0.05}
          target={[0, 0, 0]}
          dampingFactor={0.08}
          enableDamping
        />

        {/* Auto-focus */}
        <CameraFocus target={selected ? [selected.position[0], selected.position[1], selected.position[2]] : null} />

        {/* Energy Flows */}
        {ENERGY_FLOWS.map((flow, i) => {
          const fromPos = nodeMap[flow.from];
          const toPos   = nodeMap[flow.to];
          if (!fromPos || !toPos) return null;
          return (
            <FlowPath
              key={i}
              from={[fromPos[0], 0.2, fromPos[2]]}
              to={[toPos[0], 0.2, toPos[2]]}
              flowType={flow.type}
              rate={flow.rate}
            />
          );
        })}

        {/* Grid Nodes */}
        {GRID_NODES.map(node => (
          <NodeMesh
            key={node.id}
            node={node}
            selected={selected?.id === node.id}
            onHover={(n, e) => setTooltip({ node: n, screenX: e.clientX, screenY: e.clientY })}
            onLeave={() => setTooltip(null)}
            onSelect={(n) => setSelected(prev => prev?.id === n.id ? null : n)}
          />
        ))}
      </Canvas>

      {/* HTML Tooltip */}
      <NodeTooltip tooltip={tooltip} />

      {/* Legend overlay */}
      <div
        style={{
          position: 'absolute',
          bottom: 10,
          left: 10,
          display: 'flex',
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        {[
          { color: '#D89B32', label: 'Solar / Available' },
          { color: '#587A5A', label: 'Traded' },
          { color: '#8C8B87', label: 'Grid' },
        ].map(({ color, label }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'rgba(244,242,237,0.88)', padding: '3px 7px', borderRadius: 3, border: '1px solid var(--border)' }}>
            <div style={{ width: 20, height: 1.5, background: color, borderRadius: 1 }} />
            <span style={{ fontSize: 9, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</span>
          </div>
        ))}
      </div>

      {/* Control hint */}
      <div
        style={{
          position: 'absolute',
          top: 8,
          right: 10,
          fontSize: 9,
          color: 'var(--text-tertiary)',
          fontWeight: 500,
          background: 'rgba(244,242,237,0.8)',
          padding: '3px 7px',
          borderRadius: 3,
          border: '1px solid var(--border)',
        }}
      >
        Drag to rotate · Scroll to zoom · Click to inspect
      </div>
    </div>
  );
}
