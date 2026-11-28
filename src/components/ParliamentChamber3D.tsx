import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ArrowRight,
  Lock,
  Check,
  ArrowLeft,
  Users,
  X,
  Compass,
} from 'lucide-react';
import { Link } from '@tanstack/react-router';
import logo from '@/assets/nss-logo.png';

export interface Table3DPosition {
  id: string;
  x: number;
  z: number;
  rotY: number;
}

/**
 * Dynamically builds the complete parliamentary seating layout.
 * Initial layout: 25 tables (T01–T25) across 3 concentric arcs.
 * Unlimited expansion: whenever T01–T25 fill up (or overflow IDs >= T26 exist),
 * dynamically adds additional concentric parliamentary arcs (T26, T27, ...).
 */
export function buildDynamicTablePositions(registeredTableIds: string[]): Table3DPosition[] {
  const regSet = new Set(registeredTableIds);
  const highestRegistered = registeredTableIds.reduce((max, id) => {
    const m = /^T(\d+)$/.exec(id);
    return m ? Math.max(max, Number(m[1])) : max;
  }, 0);

  const initialOccupied = Array.from({ length: 25 }, (_, i) => `T${String(i + 1).padStart(2, '0')}`).filter((id) =>
    regSet.has(id),
  ).length;

  // Expand dynamically when initial 25 are full or overflow IDs exist
  const totalCount =
    initialOccupied >= 25 || highestRegistered > 25
      ? Math.max(35, highestRegistered + 10)
      : 25;

  const arcDefs: Array<{ count: number; radius: number }> = [
    { count: 7, radius: 8.2 },
    { count: 9, radius: 11.6 },
    { count: 9, radius: 15.0 },
  ];

  let remaining = totalCount - 25;
  let nextRadius = 18.4;
  while (remaining > 0) {
    const arcCount = Math.min(11, remaining);
    arcDefs.push({ count: arcCount, radius: nextRadius });
    remaining -= arcCount;
    nextRadius += 3.3;
  }

  const tables: Table3DPosition[] = [];
  const centerZ = -4.2;
  let idx = 1;

  for (const arc of arcDefs) {
    const startAngle = Math.PI * 0.14;
    const endAngle = Math.PI * 0.86;
    for (let i = 0; i < arc.count; i++) {
      const t = arc.count > 1 ? i / (arc.count - 1) : 0.5;
      const angle = endAngle - t * (endAngle - startAngle);
      const x = Math.cos(angle) * arc.radius;
      const z = centerZ + Math.sin(angle) * arc.radius;
      const rotY = Math.atan2(0 - x, -8.5 - z);
      tables.push({
        id: `T${String(idx++).padStart(2, '0')}`,
        x,
        z,
        rotY,
      });
    }
  }

  return tables;
}

// ── High-Resolution 2048×2048 Procedural PBR Textures ─────────────────────────

function createHiResTeakTexture(): THREE.CanvasTexture {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#5D3217';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    const wave = Math.sin(y * 0.035) * 11 + Math.cos(y * 0.12) * 5;
    ctx.fillStyle = `rgb(${93 + wave}, ${50 + wave * 0.6}, ${23 + wave * 0.3})`;
    ctx.fillRect(0, y, size, 2);
  }

  ctx.strokeStyle = 'rgba(26, 11, 3, 0.28)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 90; i++) {
    const y = (i / 90) * size;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(size * 0.33, y + (i % 3 === 0 ? 12 : -9), size * 0.66, y + (i % 2 === 0 ? -10 : 10), size, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHiResCarpetTexture(): THREE.CanvasTexture {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#0C472C';
  ctx.fillRect(0, 0, size, size);

  // Fine woven damask medallion pattern
  ctx.strokeStyle = 'rgba(198, 155, 75, 0.12)';
  ctx.lineWidth = 1.5;
  const step = 64;
  for (let x = 0; x <= size; x += step) {
    for (let y = 0; y <= size; y += step) {
      ctx.beginPath();
      ctx.moveTo(x, y - 22);
      ctx.lineTo(x + 22, y);
      ctx.lineTo(x, y + 22);
      ctx.lineTo(x - 22, y);
      ctx.closePath();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHiResSandstoneTexture(): THREE.CanvasTexture {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#CDB48E';
  ctx.fillRect(0, 0, size, size);

  const rows = 12;
  const cols = 6;
  const rowH = size / rows;
  const colW = size / cols;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (colW / 2);
    for (let col = -1; col <= cols; col++) {
      const shade = ((r * 11 + col * 17) % 18) - 9;
      ctx.fillStyle = `rgb(${205 + shade}, ${180 + shade}, ${142 + shade})`;
      ctx.fillRect(col * colW + offset + 1.5, r * rowH + 1.5, colW - 3, rowH - 3);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 3);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLabelTexture(
  text: string,
  status: 'available' | 'selected' | 'registered' | 'unavailable',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 180;
  canvas.height = 68;
  const ctx = canvas.getContext('2d')!;

  const bgMap = {
    available: 'rgba(14, 26, 43, 0.92)',
    selected: '#C69B4B',
    registered: '#1D4ED8',
    unavailable: 'rgba(30, 41, 59, 0.86)',
  };
  const borderMap = {
    available: '#C69B4B',
    selected: '#FFFBEB',
    registered: '#93C5FD',
    unavailable: '#64748B',
  };
  const textMap = {
    available: '#F7F2E7',
    selected: '#0E1A2B',
    registered: '#FFFFFF',
    unavailable: '#94A3B8',
  };

  ctx.fillStyle = bgMap[status];
  ctx.beginPath();
  ctx.roundRect(4, 4, 172, 60, 12);
  ctx.fill();

  ctx.lineWidth = 3;
  ctx.strokeStyle = borderMap[status];
  ctx.stroke();

  ctx.fillStyle = textMap[status];
  ctx.font = 'bold 28px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(status === 'registered' ? `${text} ✓` : text, 90, 35);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

interface ParliamentChamber3DProps {
  isRegistrationOpen: boolean;
  statusError?: boolean;
  statusLoading?: boolean;
  registeredTableIds?: string[];
  selectedTableId: string | null;
  onSelectTable: (tableId: string) => void;
  onProceedToForm: (tableId: string) => void;
}

const DEFAULT_CAM_POS = new THREE.Vector3(0, 11.2, 16.4);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.8, -1.5);

export default function ParliamentChamber3D({
  isRegistrationOpen,
  statusError = false,
  statusLoading = false,
  registeredTableIds = [],
  selectedTableId,
  onSelectTable,
  onProceedToForm,
}: ParliamentChamber3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [hoveredTableId, setHoveredTableId] = useState<string | null>(null);
  const [occupiedNotice, setOccupiedNotice] = useState<string | null>(null);

  const tables = useMemo(
    () => buildDynamicTablePositions(registeredTableIds),
    [registeredTableIds],
  );

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const camAnimRef = useRef<{
    active: boolean;
    targetPos: THREE.Vector3;
    targetLook: THREE.Vector3;
  }>({
    active: false,
    targetPos: DEFAULT_CAM_POS.clone(),
    targetLook: DEFAULT_TARGET.clone(),
  });

  const tableObjectsRef = useRef<
    Map<
      string,
      {
        group: THREE.Group;
        glowFrameMat: THREE.MeshStandardMaterial;
        badgeMat: THREE.SpriteMaterial;
        pos: Table3DPosition;
      }
    >
  >(new Map());

  const stateRef = useRef({
    isRegistrationOpen,
    registeredTableIds,
    selectedTableId,
    hoveredTableId,
  });
  stateRef.current = {
    isRegistrationOpen,
    registeredTableIds,
    selectedTableId,
    hoveredTableId,
  };

  const focusCameraOnTable = useCallback((tableId: string) => {
    const entry = tableObjectsRef.current.get(tableId);
    if (!entry) return;
    const { x, z } = entry.pos;
    const dirLen = Math.hypot(x, z + 4) || 1;
    const nx = x / dirLen;
    const nz = (z + 4) / dirLen;
    const camX = x + nx * 4.2;
    const camZ = z + nz * 4.2;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion && cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(camX, 3.8, camZ);
      controlsRef.current.target.set(x, 0.78, z);
      controlsRef.current.update();
      return;
    }

    camAnimRef.current = {
      active: true,
      targetPos: new THREE.Vector3(camX, 3.8, camZ),
      targetLook: new THREE.Vector3(x, 0.78, z),
    };
  }, []);

  const focusDais = useCallback(() => {
    const pos = new THREE.Vector3(0, 4.2, -1.8);
    const look = new THREE.Vector3(0, 1.8, -9.6);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion && cameraRef.current && controlsRef.current) {
      cameraRef.current.position.copy(pos);
      controlsRef.current.target.copy(look);
      controlsRef.current.update();
      return;
    }
    camAnimRef.current = { active: true, targetPos: pos, targetLook: look };
  }, []);

  const resetCamera = useCallback(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion && cameraRef.current && controlsRef.current) {
      cameraRef.current.position.copy(DEFAULT_CAM_POS);
      controlsRef.current.target.copy(DEFAULT_TARGET);
      controlsRef.current.update();
      return;
    }
    camAnimRef.current = {
      active: true,
      targetPos: DEFAULT_CAM_POS.clone(),
      targetLook: DEFAULT_TARGET.clone(),
    };
  }, []);

  const zoomBy = useCallback((factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const offset = cam.position.clone().sub(ctrl.target);
    const newLen = THREE.MathUtils.clamp(offset.length() * factor, 3.2, 24);
    offset.setLength(newLen);
    camAnimRef.current = {
      active: true,
      targetPos: ctrl.target.clone().add(offset),
      targetLook: ctrl.target.clone(),
    };
  }, []);

  const handleTablePick = useCallback(
    (tableId: string) => {
      const regSet = new Set(stateRef.current.registeredTableIds);
      if (regSet.has(tableId)) {
        setOccupiedNotice('This table has already been registered. Please select another available table.');
        focusCameraOnTable(tableId);
        return;
      }
      setOccupiedNotice(null);
      if (!stateRef.current.isRegistrationOpen) {
        focusCameraOnTable(tableId);
        return;
      }
      onSelectTable(tableId);
      focusCameraOnTable(tableId);
    },
    [focusCameraOnTable, onSelectTable],
  );

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#09121E');
    scene.fog = new THREE.FogExp2('#09121E', 0.0085);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.5;

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.3, 140);
    camera.position.copy(DEFAULT_CAM_POS);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(DEFAULT_TARGET);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3.2;
    controls.maxDistance = 24;
    controls.minPolarAngle = 0.14;
    controls.maxPolarAngle = Math.PI / 2.18;
    controls.panSpeed = 0.9;
    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 0.95;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controls.update();
    controlsRef.current = controls;

    const stopAnim = () => {
      camAnimRef.current.active = false;
    };
    controls.addEventListener('start', stopAnim);

    // ── Architectural Lighting ───────────────────────────────────────────────
    const hemiLight = new THREE.HemisphereLight('#FFF4DF', '#0E1A2B', 0.55);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFE6BE', 1.45);
    keyLight.position.set(10, 26, 10);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 4;
    keyLight.shadow.camera.far = 70;
    keyLight.shadow.camera.left = -26;
    keyLight.shadow.camera.right = 26;
    keyLight.shadow.camera.top = 26;
    keyLight.shadow.camera.bottom = -26;
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    const daisSpot = new THREE.PointLight('#FFD285', 24, 20, 1.4);
    daisSpot.position.set(0, 6.2, -8.5);
    scene.add(daisSpot);

    // Warm gallery perimeter uplights
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const uplight = new THREE.PointLight('#FFCC7A', 12, 18, 1.6);
      uplight.position.set(Math.cos(a) * 19.5, 4.2, Math.sin(a) * 19.5);
      scene.add(uplight);
    }

    // ── High-Res PBR Materials ───────────────────────────────────────────────
    const teakTex = createHiResTeakTexture();
    const carpetTex = createHiResCarpetTexture();
    const sandstoneTex = createHiResSandstoneTexture();

    const chamberRadius = Math.max(23.5, ...tables.map((t) => Math.hypot(t.x, t.z + 4.2) + 5.5));

    const carpetMat = new THREE.MeshStandardMaterial({
      map: carpetTex,
      roughness: 0.9,
      metalness: 0.03,
    });
    const teakMat = new THREE.MeshPhysicalMaterial({
      map: teakTex,
      roughness: 0.3,
      metalness: 0.06,
      clearcoat: 0.5,
      clearcoatRoughness: 0.22,
    });
    const darkWoodMat = new THREE.MeshStandardMaterial({
      map: teakTex,
      color: '#B5967B',
      roughness: 0.44,
      metalness: 0.05,
    });
    const leatherPadMat = new THREE.MeshStandardMaterial({
      color: '#172C22',
      roughness: 0.7,
      metalness: 0.04,
    });
    const chairVelvetMat = new THREE.MeshStandardMaterial({
      color: '#115E3C',
      roughness: 0.8,
      metalness: 0.04,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#D6AA54',
      roughness: 0.2,
      metalness: 0.9,
    });
    const lampGlowMat = new THREE.MeshStandardMaterial({
      color: '#FFF4D2',
      emissive: '#FFBE55',
      emissiveIntensity: 1.5,
      roughness: 0.28,
    });
    const sandstoneMat = new THREE.MeshStandardMaterial({
      map: sandstoneTex,
      roughness: 0.84,
      metalness: 0.03,
    });

    // ── Floor & Concentric Brass Rings ───────────────────────────────────────
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(chamberRadius, chamberRadius, 0.3, 72),
      carpetMat,
    );
    floor.position.y = -0.15;
    floor.receiveShadow = true;
    scene.add(floor);

    for (const r of [6.4, 10.0, 13.4, 16.8, 20.2]) {
      if (r < chamberRadius - 1) {
        const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.045, r + 0.045, 72), brassMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.012;
        scene.add(ring);
      }
    }

    // ── Monumental Rotunda Wall, Arches, Columns & Coffered Dome ─────────────
    const wall = new THREE.Mesh(
      new THREE.CylinderGeometry(chamberRadius - 0.1, chamberRadius - 0.1, 13.0, 64, 1, true),
      new THREE.MeshStandardMaterial({
        map: sandstoneTex,
        color: '#B89E79',
        roughness: 0.85,
        side: THREE.BackSide,
      }),
    );
    wall.position.y = 6.5;
    scene.add(wall);

    const wainscot = new THREE.Mesh(
      new THREE.CylinderGeometry(chamberRadius - 0.25, chamberRadius - 0.25, 3.0, 64, 1, true),
      new THREE.MeshStandardMaterial({
        map: teakTex,
        roughness: 0.45,
        side: THREE.BackSide,
      }),
    );
    wainscot.position.y = 1.5;
    scene.add(wainscot);

    const balcony = new THREE.Mesh(
      new THREE.RingGeometry(chamberRadius - 3.0, chamberRadius - 0.1, 64),
      sandstoneMat,
    );
    balcony.rotation.x = Math.PI / 2;
    balcony.position.y = 5.6;
    scene.add(balcony);

    const balustrade = new THREE.Mesh(
      new THREE.CylinderGeometry(chamberRadius - 2.95, chamberRadius - 2.95, 0.95, 64, 1, true),
      sandstoneMat,
    );
    balustrade.position.y = 6.08;
    scene.add(balustrade);

    const ceilingRing = new THREE.Mesh(
      new THREE.RingGeometry(8.5, chamberRadius, 64),
      new THREE.MeshStandardMaterial({
        map: teakTex,
        color: '#A18669',
        roughness: 0.62,
        side: THREE.DoubleSide,
      }),
    );
    ceilingRing.rotation.x = Math.PI / 2;
    ceilingRing.position.y = 12.8;
    scene.add(ceilingRing);

    const colShaftGeo = new THREE.CylinderGeometry(0.4, 0.46, 11.4, 24);
    const colBaseGeo = new THREE.BoxGeometry(1.2, 0.6, 1.2);
    const colCapGeo = new THREE.CylinderGeometry(0.65, 0.42, 0.6, 20);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const cx = Math.cos(a) * (chamberRadius - 1.3);
      const cz = Math.sin(a) * (chamberRadius - 1.3);

      const base = new THREE.Mesh(colBaseGeo, sandstoneMat);
      base.position.set(cx, 0.3, cz);
      base.rotation.y = -a;
      scene.add(base);

      const col = new THREE.Mesh(colShaftGeo, sandstoneMat);
      col.position.set(cx, 6.2, cz);
      col.castShadow = true;
      scene.add(col);

      const cap = new THREE.Mesh(colCapGeo, sandstoneMat);
      cap.position.set(cx, 12.2, cz);
      scene.add(cap);
    }

    // ── Speaker's Dais ───────────────────────────────────────────────────────
    const daisGroup = new THREE.Group();
    daisGroup.position.set(0, 0, -9.8);

    const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.35, 3.6), darkWoodMat);
    plinth1.position.y = 0.175;
    plinth1.receiveShadow = true;
    daisGroup.add(plinth1);

    const plinth2 = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.35, 2.6), teakMat);
    plinth2.position.y = 0.525;
    plinth2.receiveShadow = true;
    daisGroup.add(plinth2);

    const backdrop = new THREE.Mesh(new THREE.BoxGeometry(9.8, 4.8, 0.45), darkWoodMat);
    backdrop.position.set(0, 2.4, -1.6);
    backdrop.castShadow = true;
    daisGroup.add(backdrop);

    for (const px of [-3.7, -1.7, 1.7, 3.7]) {
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.6, 0.6), teakMat);
      pilaster.position.set(px, 2.3, -1.45);
      daisGroup.add(pilaster);
    }

    const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.08, 32), brassMat);
    medallion.rotation.x = Math.PI / 2;
    medallion.position.set(0, 3.5, -1.34);
    daisGroup.add(medallion);

    const daisDesk = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.88, 1.15), teakMat);
    daisDesk.position.set(0, 1.14, 0.35);
    daisDesk.castShadow = true;
    daisGroup.add(daisDesk);

    for (const lx of [-1.75, 1.75]) {
      const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.08, 16), brassMat);
      lampBase.position.set(lx, 1.62, 0.35);
      daisGroup.add(lampBase);
      const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 12), brassMat);
      lampStem.position.set(lx, 1.85, 0.35);
      daisGroup.add(lampStem);
      const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.18, 16), lampGlowMat);
      lampShade.position.set(lx, 2.08, 0.35);
      daisGroup.add(lampShade);
    }

    const sSeat = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.18, 0.82), chairVelvetMat);
    sSeat.position.set(0, 1.18, -0.45);
    daisGroup.add(sSeat);
    const sBack = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.38, 0.16), chairVelvetMat);
    sBack.position.set(0, 1.88, -0.82);
    daisGroup.add(sBack);

    const clerkTable = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.74, 1.5), teakMat);
    clerkTable.position.set(0, 0.37, 3.7);
    clerkTable.castShadow = true;
    daisGroup.add(clerkTable);

    scene.add(daisGroup);

    // ── Shared Detailed Furniture & Tabletop-Hugging Glow Frame ──────────────
    const tableGroupMap = new Map<
      string,
      {
        group: THREE.Group;
        glowFrameMat: THREE.MeshStandardMaterial;
        badgeMat: THREE.SpriteMaterial;
        pos: Table3DPosition;
      }
    >();
    const pickTargets: THREE.Object3D[] = [];

    const deskShape = new THREE.Shape();
    deskShape.moveTo(-1.18, -0.44);
    deskShape.lineTo(1.18, -0.44);
    deskShape.lineTo(1.18, 0.44);
    deskShape.lineTo(-1.18, 0.44);
    deskShape.closePath();
    const deskTopGeo = new THREE.ExtrudeGeometry(deskShape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 2,
    });
    deskTopGeo.rotateX(Math.PI / 2);

    // Tabletop-hugging glow frame (exact perimeter of the desk, NOT oversized on carpet)
    const glowFrameGeo = new THREE.BoxGeometry(2.44, 0.05, 0.96);

    const deskModestyGeo = new THREE.BoxGeometry(2.22, 0.58, 0.08);
    const deskLegGeo = new THREE.CylinderGeometry(0.045, 0.032, 0.72, 10);
    const padGeo = new THREE.BoxGeometry(0.42, 0.015, 0.28);
    const micStemGeo = new THREE.CylinderGeometry(0.009, 0.012, 0.28, 8);

    const cSeatGeo = new THREE.BoxGeometry(0.42, 0.09, 0.4);
    const cBackGeo = new THREE.BoxGeometry(0.4, 0.48, 0.07);
    const cArmGeo = new THREE.BoxGeometry(0.05, 0.04, 0.34);
    const cLegGeo = new THREE.CylinderGeometry(0.022, 0.016, 0.44, 8);

    for (const pos of tables) {
      const g = new THREE.Group();
      g.position.set(pos.x, 0, pos.z);
      g.rotation.y = pos.rotY;
      g.userData = { tableId: pos.id };

      // Tabletop-hugging glow trim right under the desktop edge
      const glowFrameMat = new THREE.MeshStandardMaterial({
        color: '#1B7A4B',
        emissive: '#0F5132',
        emissiveIntensity: 0.3,
        roughness: 0.25,
        metalness: 0.75,
      });
      const glowFrame = new THREE.Mesh(glowFrameGeo, glowFrameMat);
      glowFrame.position.y = 0.735;
      glowFrame.userData = { tableId: pos.id };
      g.add(glowFrame);

      const deskTop = new THREE.Mesh(deskTopGeo, teakMat);
      deskTop.position.y = 0.78;
      deskTop.castShadow = true;
      deskTop.receiveShadow = true;
      deskTop.userData = { tableId: pos.id };
      g.add(deskTop);

      const modesty = new THREE.Mesh(deskModestyGeo, darkWoodMat);
      modesty.position.set(0, 0.44, 0.36);
      modesty.castShadow = true;
      modesty.userData = { tableId: pos.id };
      g.add(modesty);

      for (const [lx, lz] of [
        [-1.06, -0.36],
        [1.06, -0.36],
        [-1.06, 0.36],
        [1.06, 0.36],
      ] as const) {
        const leg = new THREE.Mesh(deskLegGeo, darkWoodMat);
        leg.position.set(lx, 0.36, lz);
        g.add(leg);
      }

      for (const mx of [-0.7, 0, 0.7]) {
        const pad = new THREE.Mesh(padGeo, leatherPadMat);
        pad.position.set(mx, 0.81, -0.05);
        g.add(pad);

        const mic = new THREE.Mesh(micStemGeo, brassMat);
        mic.position.set(mx, 0.94, 0.18);
        mic.rotation.x = -0.25;
        g.add(mic);
      }

      const chairOffsets = [
        { cx: -0.72, cz: -0.68 },
        { cx: 0, cz: -0.68 },
        { cx: 0.72, cz: -0.68 },
        { cx: -0.46, cz: -1.18 },
        { cx: 0.46, cz: -1.18 },
      ];
      for (const co of chairOffsets) {
        const cGroup = new THREE.Group();
        cGroup.position.set(co.cx, 0, co.cz);

        const seat = new THREE.Mesh(cSeatGeo, chairVelvetMat);
        seat.position.y = 0.46;
        seat.castShadow = true;
        cGroup.add(seat);

        const back = new THREE.Mesh(cBackGeo, chairVelvetMat);
        back.position.set(0, 0.72, -0.17);
        back.rotation.x = -0.08;
        back.castShadow = true;
        cGroup.add(back);

        for (const ax of [-0.21, 0.21]) {
          const arm = new THREE.Mesh(cArmGeo, teakMat);
          arm.position.set(ax, 0.62, -0.02);
          cGroup.add(arm);
        }

        for (const [clx, clz] of [
          [-0.17, -0.15],
          [0.17, -0.15],
          [-0.17, 0.15],
          [0.17, 0.15],
        ] as const) {
          const cLeg = new THREE.Mesh(cLegGeo, darkWoodMat);
          cLeg.position.set(clx, 0.22, clz);
          cGroup.add(cLeg);
        }

        g.add(cGroup);
      }

      // Centered Nameplate Sprite directly above the tabletop
      const badgeTex = createLabelTexture(pos.id, 'available');
      const badgeMat = new THREE.SpriteMaterial({ map: badgeTex, depthTest: false });
      const badge = new THREE.Sprite(badgeMat);
      badge.position.set(0, 1.24, 0);
      badge.scale.set(1.05, 0.4, 1);
      badge.userData = { tableId: pos.id };
      g.add(badge);

      scene.add(g);
      tableGroupMap.set(pos.id, { group: g, glowFrameMat, badgeMat, pos });
      pickTargets.push(deskTop, modesty, glowFrame, badge);
    }

    tableObjectsRef.current = tableGroupMap;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const getHitTableId = (clientX: number, clientY: number): string | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pickTargets, false);
      if (hits.length > 0) {
        const id = hits[0]?.object.userData?.['tableId'] as string | undefined;
        return id || null;
      }
      return null;
    };

    const onPointerMove = (e: PointerEvent) => {
      const hitId = getHitTableId(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      setHoveredTableId((prev) => (prev === hitId ? prev : hitId));
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return;
      const hitId = getHitTableId(e.clientX, e.clientY);
      if (hitId) {
        handleTablePick(hitId);
      }
    };

    const onDblClick = (e: MouseEvent) => {
      const hitId = getHitTableId(e.clientX, e.clientY);
      if (hitId) {
        handleTablePick(hitId);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('dblclick', onDblClick);

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    ro.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (camAnimRef.current.active) {
        camera.position.lerp(camAnimRef.current.targetPos, 0.085);
        controls.target.lerp(camAnimRef.current.targetLook, 0.085);
        if (
          camera.position.distanceTo(camAnimRef.current.targetPos) < 0.05 &&
          controls.target.distanceTo(camAnimRef.current.targetLook) < 0.05
        ) {
          camAnimRef.current.active = false;
        }
      }

      // Subtle pulsing antique-gold glow on selected table
      const selId = stateRef.current.selectedTableId;
      if (selId && !reducedMotion) {
        const entry = tableObjectsRef.current.get(selId);
        if (entry && !stateRef.current.registeredTableIds.includes(selId)) {
          entry.glowFrameMat.emissiveIntensity = 0.85 + Math.sin(elapsed * 3.2) * 0.35;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener('start', stopAnim);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('dblclick', onDblClick);
      controls.dispose();
      envRT.dispose();
      pmrem.dispose();
      teakTex.dispose();
      carpetTex.dispose();
      sandstoneTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [tables, handleTablePick]);

  useEffect(() => {
    const regSet = new Set(registeredTableIds);

    for (const [id, entry] of tableObjectsRef.current.entries()) {
      const isReg = regSet.has(id);
      const isSel = !isReg && selectedTableId === id;
      const isHov = hoveredTableId === id;

      let status: 'available' | 'selected' | 'registered' | 'unavailable' = 'available';
      if (isReg) status = 'registered';
      else if (!isRegistrationOpen) status = 'unavailable';
      else if (isSel) status = 'selected';

      if (status === 'registered') {
        entry.glowFrameMat.color.set('#2563EB');
        entry.glowFrameMat.emissive.set('#1D4ED8');
        entry.glowFrameMat.emissiveIntensity = 0.9;
      } else if (status === 'selected') {
        entry.glowFrameMat.color.set('#DFB96E');
        entry.glowFrameMat.emissive.set('#C69B4B');
        entry.glowFrameMat.emissiveIntensity = 1.05;
      } else if (status === 'unavailable') {
        entry.glowFrameMat.color.set('#475569');
        entry.glowFrameMat.emissive.set('#000000');
        entry.glowFrameMat.emissiveIntensity = 0;
      } else if (isHov) {
        entry.glowFrameMat.color.set('#DFB96E');
        entry.glowFrameMat.emissive.set('#C69B4B');
        entry.glowFrameMat.emissiveIntensity = 0.75;
      } else {
        entry.glowFrameMat.color.set('#1B7A4B');
        entry.glowFrameMat.emissive.set('#0F5132');
        entry.glowFrameMat.emissiveIntensity = 0.25;
      }

      const nextTex = createLabelTexture(id, status === 'available' && isHov ? 'selected' : status);
      entry.badgeMat.map?.dispose();
      entry.badgeMat.map = nextTex;
      entry.badgeMat.needsUpdate = true;
    }
  }, [isRegistrationOpen, registeredTableIds, selectedTableId, hoveredTableId]);

  const registeredSet = new Set(registeredTableIds);

  if (webglFailed) {
    return (
      <section className="yds-3d-fallback-full" aria-label="Parliamentary Tables Fallback">
        <div className="p-6 max-w-3xl mx-auto">
          <p className="yds-mono-tag mb-4">YDS PARLIAMENT · {tables.length} PARLIAMENTARY TABLES</p>
          <div className="grid grid-cols-5 gap-2">
            {tables.map((t) => {
              const isReg = registeredSet.has(t.id);
              const isSel = !isReg && selectedTableId === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  disabled={!isRegistrationOpen && !isReg}
                  onClick={() => handleTablePick(t.id)}
                  className={`yds-mobile-t-btn ${
                    isReg ? 'is-registered' : !isRegistrationOpen ? 'is-unavailable' : isSel ? 'is-selected' : 'is-available'
                  }`}
                >
                  {t.id} {isReg && <Check size={12} />}
                </button>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className="yds-full-3d-viewport"
      aria-label="Full-Screen Interactive 3D Youth Democratic Summit Parliament Chamber"
    >
      <div
        ref={mountRef}
        className="yds-full-3d-canvas"
        role="application"
        aria-label="3D Parliamentary Chamber — Drag to rotate, right-drag or two-finger drag to pan, scroll or pinch to zoom"
      />

      {/* Floating Top Glass HUD */}
      <div className="yds-overlay-top">
        <div className="yds-overlay-tl">
          <Link to="/" className="yds-glass-back" aria-label="Return to Youth Democratic Summit Homepage">
            <ArrowLeft size={14} aria-hidden="true" />
            <img src={logo} alt="NSS MJCET" width={24} height={24} className="rounded-full" />
            <span className="yds-glass-brand">YDS PARLIAMENT</span>
          </Link>

          <div className="yds-glass-status">
            <span
              className={`yds-3d-dot ${
                statusLoading ? 'is-loading' : statusError ? 'is-error' : isRegistrationOpen ? 'is-open' : 'is-closed'
              }`}
              aria-hidden="true"
            />
            <span>
              {statusLoading
                ? 'Checking Status…'
                : statusError
                  ? 'Database Offline'
                  : isRegistrationOpen
                    ? 'Registrations Open'
                    : 'Registrations Closed'}
            </span>
          </div>
        </div>

        <div className="yds-overlay-tr">
          <div className="yds-compact-legend" role="list" aria-label="Table status legend">
            <span className="yds-compact-legend-item" role="listitem">
              <span className="yds-swatch yds-swatch--available" aria-hidden="true" /> Available
            </span>
            <span className="yds-compact-legend-item" role="listitem">
              <span className="yds-swatch yds-swatch--selected" aria-hidden="true" /> Selected
            </span>
            <span className="yds-compact-legend-item" role="listitem">
              <span className="yds-swatch yds-swatch--registered" aria-hidden="true" /> Registered
            </span>
            <span className="yds-compact-legend-item" role="listitem">
              <span className="yds-swatch yds-swatch--unavailable" aria-hidden="true" /> Unavailable
            </span>
          </div>
        </div>
      </div>

      {/* Floating Bottom-Left Camera Controls */}
      <div className="yds-overlay-bl">
        <div className="yds-3d-zoom-group" role="group" aria-label="Camera controls">
          <button
            type="button"
            className="yds-3d-ctrl-btn"
            onClick={() => zoomBy(0.75)}
            aria-label="Zoom in"
            title="Zoom in"
          >
            <ZoomIn size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="yds-3d-ctrl-btn"
            onClick={() => zoomBy(1.3)}
            aria-label="Zoom out"
            title="Zoom out"
          >
            <ZoomOut size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="yds-3d-ctrl-btn yds-3d-ctrl-btn--text"
            onClick={focusDais}
            aria-label="Focus Speaker's Dais"
          >
            <Compass size={14} aria-hidden="true" />
            <span>Dais</span>
          </button>
          <button
            type="button"
            className="yds-3d-ctrl-btn yds-3d-ctrl-btn--text"
            onClick={resetCamera}
            aria-label="Reset camera view"
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Reset View</span>
          </button>
        </div>

        <p className="yds-overlay-hint">
          {statusLoading
            ? 'Checking registration availability…'
            : statusError
              ? 'Registration status unavailable (Database offline)'
              : isRegistrationOpen
                ? 'Explore the Parliament and select an available table.'
                : 'Registrations are currently closed.'}
        </p>
      </div>

      {/* Selected Table Panel */}
      {selectedTableId && !registeredSet.has(selectedTableId) && isRegistrationOpen && (
        <aside className="yds-selected-panel" role="region" aria-label={`Table ${selectedTableId} Details`}>
          <div className="yds-selected-panel-head">
            <h3>Table {selectedTableId}</h3>
            <button
              type="button"
              className="yds-selected-close"
              onClick={() => {
                onSelectTable('');
                resetCamera();
              }}
              aria-label="Deselect table"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
          <span className="yds-selected-badge">
            <span className="yds-swatch yds-swatch--available" aria-hidden="true" />
            Available
          </span>
          <div className="yds-selected-meta">
            <Users size={15} className="text-gold flex-none" aria-hidden="true" />
            <span>
              <strong>Team Registration</strong>
              <small className="block text-[rgba(247,242,231,0.72)]">
                5 Members (1 Team Leader + 4 Members)
              </small>
            </span>
          </div>
          <button
            type="button"
            className="yds-3d-proceed-btn w-full justify-center"
            onClick={() => onProceedToForm(selectedTableId)}
          >
            <span>Continue to Registration</span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </aside>
      )}

      {occupiedNotice && (
        <div className="yds-overlay-alert" role="alert">
          <Lock size={15} aria-hidden="true" />
          <span>{occupiedNotice}</span>
        </div>
      )}

      {/* Accessible Keyboard Table Selector */}
      <div className="sr-only" role="group" aria-label="Keyboard table selector">
        {tables.map((t) => {
          const isReg = registeredSet.has(t.id);
          return (
            <button
              key={t.id}
              type="button"
              disabled={!isRegistrationOpen && !isReg}
              onClick={() => handleTablePick(t.id)}
            >
              {isReg
                ? `Table ${t.id} — Already registered`
                : isRegistrationOpen
                  ? `Select Table ${t.id}`
                  : `Table ${t.id} — Unavailable`}
            </button>
          );
        })}
      </div>
    </section>
  );
}
