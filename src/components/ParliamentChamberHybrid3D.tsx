import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Lock,
  Plus,
  RotateCcw,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import topMasterImg from '@/assets/parliament-top-master.jpg';
import logo from '@/assets/nss-logo.png';

export interface TableMapSpec {
  id: string;
  /** [x, y] vertices in 1024×682 master image space */
  poly: Array<[number, number]>;
  cx: number;
  cy: number;
}

const IMG_W = 1024;
const IMG_H = 682;
const PLANE_W = 30;
const PLANE_H = (PLANE_W * IMG_H) / IMG_W; // ~19.98

function pxToWorld(px: number, py: number): [number, number] {
  return [(px / IMG_W - 0.5) * PLANE_W, (py / IMG_H - 0.5) * PLANE_H];
}

/**
 * 40 parliamentary delegation tables (T01–T40) calibrated to the actual
 * curved wooden desks in `parliament-top-master.jpg` (1024×682).
 */
const INITIAL_40_TABLES: TableMapSpec[] = [
  // Flanking & Inner Horseshoe Desks (T01–T14)
  { id: 'T01', poly: [[344, 238], [388, 244], [374, 314], [330, 308]], cx: 359, cy: 276 },
  { id: 'T02', poly: [[346, 356], [376, 342], [406, 386], [376, 402]], cx: 376, cy: 372 },
  { id: 'T03', poly: [[648, 342], [678, 356], [648, 402], [618, 386]], cx: 648, cy: 372 },
  { id: 'T04', poly: [[636, 244], [680, 238], [694, 308], [650, 314]], cx: 665, cy: 276 },
  { id: 'T05', poly: [[404, 404], [478, 424], [472, 448], [396, 426]], cx: 437, cy: 425 },
  { id: 'T06', poly: [[546, 424], [620, 404], [628, 426], [552, 448]], cx: 587, cy: 425 },
  { id: 'T07', poly: [[350, 452], [478, 480], [472, 506], [342, 476]], cx: 410, cy: 478 },
  { id: 'T08', poly: [[546, 480], [674, 452], [682, 476], [552, 506]], cx: 614, cy: 478 },
  { id: 'T09', poly: [[296, 496], [476, 534], [470, 562], [288, 522]], cx: 382, cy: 528 },
  { id: 'T10', poly: [[548, 534], [728, 496], [736, 522], [554, 562]], cx: 642, cy: 528 },
  { id: 'T11', poly: [[240, 540], [476, 592], [470, 624], [230, 570]], cx: 353, cy: 582 },
  { id: 'T12', poly: [[548, 592], [784, 540], [794, 570], [554, 624]], cx: 671, cy: 582 },
  { id: 'T13', poly: [[228, 608], [476, 650], [472, 676], [220, 636]], cx: 349, cy: 642 },
  { id: 'T14', poly: [[548, 650], [796, 608], [804, 636], [552, 676]], cx: 675, cy: 642 },

  // Left Wing Concentric Arcs (T15–T27)
  { id: 'T15', poly: [[292, 226], [324, 234], [304, 316], [272, 308]], cx: 298, cy: 271 },
  { id: 'T16', poly: [[274, 344], [306, 338], [334, 404], [302, 412]], cx: 304, cy: 374 },
  { id: 'T17', poly: [[310, 418], [338, 408], [366, 438], [338, 450]], cx: 338, cy: 428 },
  { id: 'T18', poly: [[246, 198], [280, 208], [242, 298], [210, 288]], cx: 244, cy: 248 },
  { id: 'T19', poly: [[212, 318], [246, 314], [268, 396], [234, 402]], cx: 240, cy: 358 },
  { id: 'T20', poly: [[242, 410], [274, 402], [308, 452], [276, 462]], cx: 275, cy: 431 },
  { id: 'T21', poly: [[204, 166], [238, 180], [188, 284], [156, 270]], cx: 196, cy: 225 },
  { id: 'T22', poly: [[156, 304], [190, 302], [204, 398], [170, 402]], cx: 180, cy: 351 },
  { id: 'T23', poly: [[174, 412], [208, 406], [250, 478], [216, 486]], cx: 212, cy: 445 },
  { id: 'T24', poly: [[156, 144], [190, 160], [132, 262], [100, 246]], cx: 144, cy: 203 },
  { id: 'T25', poly: [[98, 292], [132, 292], [140, 392], [106, 392]], cx: 119, cy: 342 },
  { id: 'T26', poly: [[110, 404], [144, 400], [188, 486], [154, 492]], cx: 149, cy: 445 },
  { id: 'T27', poly: [[156, 502], [190, 494], [242, 566], [208, 576]], cx: 199, cy: 534 },

  // Right Wing Concentric Arcs (T28–T40)
  { id: 'T28', poly: [[700, 234], [732, 226], [752, 308], [720, 316]], cx: 726, cy: 271 },
  { id: 'T29', poly: [[718, 338], [750, 344], [722, 412], [690, 404]], cx: 720, cy: 374 },
  { id: 'T30', poly: [[686, 408], [714, 418], [686, 450], [658, 438]], cx: 686, cy: 428 },
  { id: 'T31', poly: [[744, 208], [778, 198], [814, 288], [782, 298]], cx: 780, cy: 248 },
  { id: 'T32', poly: [[778, 314], [812, 318], [790, 402], [756, 396]], cx: 784, cy: 358 },
  { id: 'T33', poly: [[750, 402], [782, 410], [748, 462], [716, 452]], cx: 749, cy: 431 },
  { id: 'T34', poly: [[786, 180], [820, 166], [868, 270], [836, 284]], cx: 828, cy: 225 },
  { id: 'T35', poly: [[834, 302], [868, 304], [854, 402], [820, 398]], cx: 844, cy: 351 },
  { id: 'T36', poly: [[816, 406], [850, 412], [808, 486], [774, 478]], cx: 812, cy: 445 },
  { id: 'T37', poly: [[834, 160], [868, 144], [924, 246], [892, 262]], cx: 880, cy: 203 },
  { id: 'T38', poly: [[892, 292], [926, 292], [918, 392], [884, 392]], cx: 905, cy: 342 },
  { id: 'T39', poly: [[880, 400], [914, 404], [870, 492], [836, 486]], cx: 875, cy: 445 },
  { id: 'T40', poly: [[834, 494], [868, 502], [816, 576], [782, 566]], cx: 825, cy: 534 },
];

/**
 * Dynamically generates additional delegation table IDs beyond T40 (T41, T42, ...)
 * whenever all 40 initial tables are occupied or overflow IDs exist.
 */
function buildOverflowTables(registeredIds: string[]): string[] {
  const regSet = new Set(registeredIds);
  const highestExisting = registeredIds.reduce((max, id) => {
    const m = /^T(\d+)$/.exec(id);
    return m ? Math.max(max, Number(m[1])) : max;
  }, 40);

  const initialOccupiedCount = INITIAL_40_TABLES.filter((t) => regSet.has(t.id)).length;
  if (initialOccupiedCount < INITIAL_40_TABLES.length && highestExisting <= 40) {
    return [];
  }

  const targetMax = Math.max(45, highestExisting + 5);
  const overflow: string[] = [];
  for (let n = 41; n <= targetMax; n++) {
    overflow.push(`T${String(n).padStart(2, '0')}`);
  }
  return overflow;
}

function createLabelTexture(
  text: string,
  status: 'available' | 'selected' | 'registered' | 'unavailable',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  const bgMap = {
    available: 'rgba(14, 26, 43, 0.9)',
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
  ctx.roundRect(4, 4, 152, 56, 12);
  ctx.fill();

  ctx.lineWidth = 3;
  ctx.strokeStyle = borderMap[status];
  ctx.stroke();

  ctx.fillStyle = textMap[status];
  ctx.font = 'bold 28px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(status === 'registered' ? `${text} ✓` : text, 80, 33);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

interface ParliamentChamberHybrid3DProps {
  isRegistrationOpen: boolean;
  statusError?: boolean;
  statusLoading?: boolean;
  registeredTableIds?: string[];
  selectedTableId: string | null;
  onSelectTable: (tableId: string) => void;
  onProceedToForm: (tableId: string) => void;
}

const DEFAULT_CAM_POS = new THREE.Vector3(0, 17.5, 11.5);
const DEFAULT_TARGET = new THREE.Vector3(0, 0, 0.2);
const TOP_VIEW_CAM_POS = new THREE.Vector3(0, 22.8, 0.15);

export default function ParliamentChamberHybrid3D({
  isRegistrationOpen,
  statusError = false,
  statusLoading = false,
  registeredTableIds = [],
  selectedTableId,
  onSelectTable,
  onProceedToForm,
}: ParliamentChamberHybrid3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [hoveredTableId, setHoveredTableId] = useState<string | null>(null);
  const [occupiedNotice, setOccupiedNotice] = useState<string | null>(null);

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
        fillMat: THREE.MeshBasicMaterial;
        lineMat: THREE.LineBasicMaterial;
        badgeMat: THREE.SpriteMaterial;
        worldCenter: [number, number];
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

  const registeredSet = useMemo(() => new Set(registeredTableIds), [registeredTableIds]);
  const overflowTables = useMemo(() => buildOverflowTables(registeredTableIds), [registeredTableIds]);

  const animateCameraTo = useCallback((pos: THREE.Vector3, look: THREE.Vector3) => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion && cameraRef.current && controlsRef.current) {
      cameraRef.current.position.copy(pos);
      controlsRef.current.target.copy(look);
      controlsRef.current.update();
      return;
    }
    camAnimRef.current = { active: true, targetPos: pos, targetLook: look };
  }, []);

  const focusTable = useCallback(
    (tableId: string) => {
      const entry = tableObjectsRef.current.get(tableId);
      if (!entry) return;
      const [wx, wz] = entry.worldCenter;
      animateCameraTo(new THREE.Vector3(wx, 7.2, wz + 5.2), new THREE.Vector3(wx, 0.1, wz));
    },
    [animateCameraTo],
  );

  const resetCamera = useCallback(() => {
    animateCameraTo(DEFAULT_CAM_POS.clone(), DEFAULT_TARGET.clone());
  }, [animateCameraTo]);

  const setTopView = useCallback(() => {
    animateCameraTo(TOP_VIEW_CAM_POS.clone(), new THREE.Vector3(0, 0, 0));
  }, [animateCameraTo]);

  const zoomBy = useCallback((factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const offset = cam.position.clone().sub(ctrl.target);
    const newLen = THREE.MathUtils.clamp(offset.length() * factor, 5.5, 28);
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
        focusTable(tableId);
        return;
      }
      setOccupiedNotice(null);
      if (!stateRef.current.isRegistrationOpen) {
        focusTable(tableId);
        return;
      }
      onSelectTable(tableId);
      focusTable(tableId);
    },
    [focusTable, onSelectTable],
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
    renderer.toneMapping = THREE.NoToneMapping;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#09121E');

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.4, 120);
    camera.position.copy(DEFAULT_CAM_POS);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(DEFAULT_TARGET);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.minDistance = 5.5;
    controls.maxDistance = 28;
    controls.minPolarAngle = 0.02;
    controls.maxPolarAngle = Math.PI / 2.35;
    controls.panSpeed = 0.9;
    controls.rotateSpeed = 0.7;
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

    // ── Photorealistic Master Top-View Projected Floor Plane ─────────────────
    const texLoader = new THREE.TextureLoader();
    const masterTex = texLoader.load(topMasterImg);
    masterTex.colorSpace = THREE.SRGBColorSpace;
    masterTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const floorPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(PLANE_W, PLANE_H),
      new THREE.MeshBasicMaterial({ map: masterTex }),
    );
    floorPlane.rotation.x = -Math.PI / 2;
    floorPlane.position.y = 0;
    scene.add(floorPlane);

    // Subtle dark architectural frame surrounding the master chamber plane
    const surround = new THREE.Mesh(
      new THREE.RingGeometry(18.5, 45, 64),
      new THREE.MeshBasicMaterial({ color: '#09121E', side: THREE.DoubleSide }),
    );
    surround.rotation.x = -Math.PI / 2;
    surround.position.y = -0.02;
    scene.add(surround);

    // ── 40 Image-Locked 3D Table Hotspots (T01–T40) ──────────────────────────
    const tableGroupMap = new Map<
      string,
      {
        fillMat: THREE.MeshBasicMaterial;
        lineMat: THREE.LineBasicMaterial;
        badgeMat: THREE.SpriteMaterial;
        worldCenter: [number, number];
      }
    >();
    const pickTargets: THREE.Object3D[] = [];

    for (const t of INITIAL_40_TABLES) {
      const shape = new THREE.Shape();
      const linePts: THREE.Vector3[] = [];
      t.poly.forEach(([px, py], i) => {
        const [wx, wz] = pxToWorld(px, py);
        // ShapeGeometry lies in XY, rotated -PI/2 around X -> Y becomes -Z
        if (i === 0) shape.moveTo(wx, -wz);
        else shape.lineTo(wx, -wz);
        linePts.push(new THREE.Vector3(wx, 0.04, wz));
      });
      shape.closePath();

      const fillGeo = new THREE.ShapeGeometry(shape);
      fillGeo.rotateX(-Math.PI / 2);
      const fillMat = new THREE.MeshBasicMaterial({
        color: '#C69B4B',
        transparent: true,
        opacity: 0.04,
        depthWrite: false,
      });
      const fillMesh = new THREE.Mesh(fillGeo, fillMat);
      fillMesh.position.y = 0.025;
      fillMesh.userData = { tableId: t.id };
      scene.add(fillMesh);

      const lineGeo = new THREE.BufferGeometry().setFromPoints(linePts);
      const lineMat = new THREE.LineBasicMaterial({
        color: '#C69B4B',
        transparent: true,
        opacity: 0.45,
      });
      const lineLoop = new THREE.LineLoop(lineGeo, lineMat);
      scene.add(lineLoop);

      const [cxWorld, czWorld] = pxToWorld(t.cx, t.cy);
      const badgeTex = createLabelTexture(t.id, 'available');
      const badgeMat = new THREE.SpriteMaterial({ map: badgeTex, depthTest: false });
      const badge = new THREE.Sprite(badgeMat);
      badge.position.set(cxWorld, 0.3, czWorld);
      badge.scale.set(0.88, 0.35, 1);
      badge.userData = { tableId: t.id };
      scene.add(badge);

      tableGroupMap.set(t.id, {
        fillMat,
        lineMat,
        badgeMat,
        worldCenter: [cxWorld, czWorld],
      });
      pickTargets.push(fillMesh, badge);
    }

    tableObjectsRef.current = tableGroupMap;

    // ── Raycasting ───────────────────────────────────────────────────────────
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
        camera.position.lerp(camAnimRef.current.targetPos, 0.09);
        controls.target.lerp(camAnimRef.current.targetLook, 0.09);
        if (
          camera.position.distanceTo(camAnimRef.current.targetPos) < 0.05 &&
          controls.target.distanceTo(camAnimRef.current.targetLook) < 0.05
        ) {
          camAnimRef.current.active = false;
        }
      }

      const selId = stateRef.current.selectedTableId;
      if (selId && !reducedMotion) {
        const entry = tableObjectsRef.current.get(selId);
        if (entry && !stateRef.current.registeredTableIds.includes(selId)) {
          entry.fillMat.opacity = 0.24 + Math.sin(elapsed * 3.2) * 0.1;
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
      masterTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [handleTablePick]);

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
        entry.fillMat.color.set('#2563EB');
        entry.fillMat.opacity = 0.34;
        entry.lineMat.color.set('#93C5FD');
        entry.lineMat.opacity = 0.95;
      } else if (status === 'selected') {
        entry.fillMat.color.set('#DFB96E');
        entry.fillMat.opacity = 0.3;
        entry.lineMat.color.set('#FFFBEB');
        entry.lineMat.opacity = 1;
      } else if (status === 'unavailable') {
        entry.fillMat.color.set('#475569');
        entry.fillMat.opacity = 0.14;
        entry.lineMat.color.set('#64748B');
        entry.lineMat.opacity = 0.35;
      } else if (isHov) {
        entry.fillMat.color.set('#DFB96E');
        entry.fillMat.opacity = 0.24;
        entry.lineMat.color.set('#DFB96E');
        entry.lineMat.opacity = 0.95;
      } else {
        entry.fillMat.color.set('#C69B4B');
        entry.fillMat.opacity = 0.05;
        entry.lineMat.color.set('#C69B4B');
        entry.lineMat.opacity = 0.45;
      }

      const nextTex = createLabelTexture(id, status === 'available' && isHov ? 'selected' : status);
      entry.badgeMat.map?.dispose();
      entry.badgeMat.map = nextTex;
      entry.badgeMat.needsUpdate = true;
    }
  }, [isRegistrationOpen, registeredTableIds, selectedTableId, hoveredTableId]);

  if (webglFailed) {
    return (
      <section className="yds-3d-fallback-full" aria-label="Parliamentary Tables Fallback">
        <div className="p-6 max-w-4xl mx-auto">
          <p className="yds-mono-tag mb-4">YDS PARLIAMENT · 40+ PARLIAMENTARY TABLES</p>
          <div className="grid grid-cols-5 sm:grid-cols-8 gap-2">
            {INITIAL_40_TABLES.map((t) => {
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
      aria-label="Interactive Youth Democratic Summit Parliamentary Chamber"
    >
      {/* Hybrid Image-Projected 3D Canvas */}
      <div
        ref={mountRef}
        className="yds-full-3d-canvas"
        role="application"
        aria-label="Photorealistic 3D Parliamentary Chamber — Drag to rotate 360°, scroll or pinch to zoom, click any table T01 to T40"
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

      {/* Dynamic Overflow Gallery Tables (T41+ automatically provisioned beyond T40) */}
      {overflowTables.length > 0 && (
        <div className="yds-overflow-gallery" role="region" aria-label="Extended Gallery Delegation Tables">
          <span className="yds-mono-tag flex items-center gap-1">
            <Plus size={12} aria-hidden="true" /> EXTENDED GALLERY TIER (T41+)
          </span>
          <div className="yds-overflow-pills">
            {overflowTables.map((id) => {
              const isReg = registeredSet.has(id);
              const isSel = !isReg && selectedTableId === id;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={!isRegistrationOpen && !isReg}
                  onClick={() => handleTablePick(id)}
                  className={`yds-mobile-t-btn px-2.5 ${
                    isReg ? 'is-registered' : !isRegistrationOpen ? 'is-unavailable' : isSel ? 'is-selected' : 'is-available'
                  }`}
                >
                  {id} {isReg && <Check size={11} />}
                </button>
              );
            })}
          </div>
        </div>
      )}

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
            onClick={setTopView}
            aria-label="Top view"
          >
            <Compass size={14} aria-hidden="true" />
            <span>Top View</span>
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
                ? 'Press on any table to register'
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
            <span>Register This Table</span>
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

      {/* Accessible Keyboard Table Selector for all 40 tables */}
      <div className="sr-only" role="group" aria-label="Keyboard table selector T01 to T40">
        {INITIAL_40_TABLES.map((t) => {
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
