import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Lock,
  Plus,
  RotateCcw,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import frontChamberImg from '@/assets/parliament-front-clean.jpg';
import logo from '@/assets/nss-logo.png';

export interface PhotorealTable {
  id: string;
  points: string;
  cx: number;
  cy: number;
}

const IMG_W = 1024;
const IMG_H = 576;

/**
 * 40 initial parliamentary delegation tables (T01–T40) calibrated to the
 * actual curved wooden desks in `parliament-front-clean.jpg` (1024×576).
 */
const INITIAL_CHAMBER_TABLES: PhotorealTable[] = [
  // Arc 1 — Innermost horseshoe desks around the well (T01–T06)
  { id: 'T01', points: '306,336 332,326 340,334 314,344', cx: 323, cy: 335 },
  { id: 'T02', points: '316,356 362,368 358,378 310,366', cx: 336, cy: 367 },
  { id: 'T03', points: '370,370 432,378 430,388 368,380', cx: 400, cy: 379 },
  { id: 'T04', points: '592,378 654,370 656,380 594,388', cx: 624, cy: 379 },
  { id: 'T05', points: '662,368 708,356 714,366 666,378', cx: 688, cy: 367 },
  { id: 'T06', points: '692,326 718,336 710,344 684,334', cx: 701, cy: 335 },

  // Arc 2 — Second curved tier (T07–T14)
  { id: 'T07', points: '248,324 282,312 290,320 256,332', cx: 269, cy: 322 },
  { id: 'T08', points: '254,352 312,376 306,388 248,364', cx: 280, cy: 370 },
  { id: 'T09', points: '322,380 392,394 388,408 318,392', cx: 355, cy: 393 },
  { id: 'T10', points: '400,396 472,404 470,418 398,410', cx: 435, cy: 407 },
  { id: 'T11', points: '552,404 624,396 626,410 554,418', cx: 589, cy: 407 },
  { id: 'T12', points: '632,394 702,380 706,392 636,408', cx: 669, cy: 393 },
  { id: 'T13', points: '712,376 770,352 776,364 718,388', cx: 744, cy: 370 },
  { id: 'T14', points: '742,312 776,324 768,332 734,320', cx: 755, cy: 322 },

  // Arc 3 — Third curved tier (T15–T22)
  { id: 'T15', points: '196,316 232,304 240,314 204,326', cx: 218, cy: 315 },
  { id: 'T16', points: '196,356 266,390 258,406 188,370', cx: 227, cy: 380 },
  { id: 'T17', points: '274,394 366,418 360,436 268,410', cx: 317, cy: 414 },
  { id: 'T18', points: '376,420 474,430 472,448 374,438', cx: 424, cy: 434 },
  { id: 'T19', points: '550,430 648,420 650,438 552,448', cx: 600, cy: 434 },
  { id: 'T20', points: '658,418 750,394 756,410 664,436', cx: 707, cy: 414 },
  { id: 'T21', points: '758,390 828,356 836,370 766,406', cx: 797, cy: 380 },
  { id: 'T22', points: '792,304 828,316 820,326 784,314', cx: 806, cy: 315 },

  // Arc 4 — Fourth curved tier (T23–T30)
  { id: 'T23', points: '132,332 178,318 186,330 140,344', cx: 159, cy: 331 },
  { id: 'T24', points: '132,374 218,416 208,436 122,392', cx: 170, cy: 404 },
  { id: 'T25', points: '230,420 344,452 338,476 222,442', cx: 283, cy: 448 },
  { id: 'T26', points: '356,454 478,466 476,492 352,478', cx: 416, cy: 472 },
  { id: 'T27', points: '546,466 668,454 672,478 548,492', cx: 609, cy: 472 },
  { id: 'T28', points: '680,452 794,420 802,442 686,476', cx: 741, cy: 448 },
  { id: 'T29', points: '806,416 892,374 902,392 816,436', cx: 854, cy: 404 },
  { id: 'T30', points: '846,318 892,332 884,344 838,330', cx: 865, cy: 331 },

  // Arc 5 — Foreground & outer gallery desks (T31–T40)
  { id: 'T31', points: '68,388 118,368 128,386 78,408', cx: 98, cy: 387 },
  { id: 'T32', points: '70,418 156,464 142,488 56,440', cx: 106, cy: 452 },
  { id: 'T33', points: '174,470 318,512 308,542 162,498', cx: 240, cy: 505 },
  { id: 'T34', points: '334,514 474,528 472,562 330,546', cx: 402, cy: 537 },
  { id: 'T35', points: '550,528 690,514 694,546 552,562', cx: 621, cy: 537 },
  { id: 'T36', points: '706,512 850,470 862,498 716,542', cx: 784, cy: 505 },
  { id: 'T37', points: '868,464 954,418 968,440 882,488', cx: 918, cy: 452 },
  { id: 'T38', points: '906,368 956,388 946,408 896,386', cx: 926, cy: 387 },
  { id: 'T39', points: '52,292 108,284 114,296 58,304', cx: 83, cy: 294 },
  { id: 'T40', points: '916,284 972,292 966,304 910,296', cx: 941, cy: 294 },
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

  const initialOccupiedCount = INITIAL_CHAMBER_TABLES.filter((t) => regSet.has(t.id)).length;
  const allInitialFull = initialOccupiedCount >= INITIAL_CHAMBER_TABLES.length;

  if (!allInitialFull && highestExisting <= 40) {
    return [];
  }

  const targetMax = Math.max(45, highestExisting + 5);
  const overflow: string[] = [];
  for (let n = 41; n <= targetMax; n++) {
    overflow.push(`T${String(n).padStart(2, '0')}`);
  }
  return overflow;
}

interface ParliamentChamberPhotorealProps {
  isRegistrationOpen: boolean;
  statusError?: boolean;
  statusLoading?: boolean;
  registeredTableIds?: string[];
  selectedTableId: string | null;
  onSelectTable: (tableId: string) => void;
  onProceedToForm: (tableId: string) => void;
}

export default function ParliamentChamberPhotoreal({
  isRegistrationOpen,
  statusError = false,
  statusLoading = false,
  registeredTableIds = [],
  selectedTableId,
  onSelectTable,
  onProceedToForm,
}: ParliamentChamberPhotorealProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [occupiedNotice, setOccupiedNotice] = useState<string | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number; moved: boolean }>({
    x: 0,
    y: 0,
    panX: 0,
    panY: 0,
    moved: false,
  });

  const registeredSet = useMemo(() => new Set(registeredTableIds), [registeredTableIds]);
  const overflowTables = useMemo(() => buildOverflowTables(registeredTableIds), [registeredTableIds]);

  const clampPan = useCallback((nx: number, ny: number, nextZoom: number) => {
    const vp = viewportRef.current;
    if (!vp) return { x: 0, y: 0 };
    const coverScale = Math.max(vp.clientWidth / IMG_W, vp.clientHeight / IMG_H);
    const renderedW = IMG_W * coverScale * nextZoom;
    const renderedH = IMG_H * coverScale * nextZoom;
    const maxX = Math.max(0, (renderedW - vp.clientWidth) / 2);
    const maxY = Math.max(0, (renderedH - vp.clientHeight) / 2);
    return {
      x: Math.max(-maxX, Math.min(maxX, nx)),
      y: Math.max(-maxY, Math.min(maxY, ny)),
    };
  }, []);

  const focusTable = useCallback(
    (table: PhotorealTable) => {
      const vp = viewportRef.current;
      if (!vp) return;
      const targetZoom = 1.95;
      const coverScale = Math.max(vp.clientWidth / IMG_W, vp.clientHeight / IMG_H);
      const dx = (table.cx - IMG_W / 2) * coverScale;
      const dy = (table.cy - IMG_H / 2) * coverScale;
      const nextPan = clampPan(-dx * targetZoom, -dy * targetZoom, targetZoom);
      setZoom(targetZoom);
      setPan(nextPan);
    },
    [clampPan],
  );

  const resetCamera = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const zoomBy = useCallback(
    (delta: number) => {
      setZoom((prev) => {
        const next = Math.max(1, Math.min(3.2, Number((prev + delta).toFixed(2))));
        setPan((p) => clampPan(p.x, p.y, next));
        return next;
      });
    },
    [clampPan],
  );

  const handleTableClick = useCallback(
    (tableId: string, chamberTable?: PhotorealTable) => {
      if (registeredSet.has(tableId)) {
        setOccupiedNotice('This table has already been registered. Please select another available table.');
        if (chamberTable) focusTable(chamberTable);
        return;
      }
      setOccupiedNotice(null);
      if (!isRegistrationOpen) {
        if (chamberTable) focusTable(chamberTable);
        return;
      }
      onSelectTable(tableId);
      if (chamberTable) focusTable(chamberTable);
    },
    [focusTable, isRegistrationOpen, onSelectTable, registeredSet],
  );

  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.22 : -0.22;
      zoomBy(delta);
    };
    vp.addEventListener('wheel', onWheel, { passive: false });
    return () => vp.removeEventListener('wheel', onWheel);
  }, [zoomBy]);

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button, a, .yds-table-group')) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
      moved: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.hypot(dx, dy) > 4) {
      dragStartRef.current.moved = true;
    }
    setPan(clampPan(dragStartRef.current.panX + dx, dragStartRef.current.panY + dy, zoom));
  };

  const onPointerUp = () => {
    setIsDragging(false);
  };

  const selectedIsRegistered = selectedTableId ? registeredSet.has(selectedTableId) : false;

  return (
    <section
      ref={viewportRef}
      className="yds-full-3d-viewport"
      aria-label="Interactive Youth Democratic Summit Parliamentary Chamber"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
    >
      {/* Zoomable & Pannable Photorealistic Reference Chamber */}
      <div
        className="yds-photo-stage"
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          transition: isDragging ? 'none' : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <div className="yds-photo-frame">
          <img
            src={frontChamberImg}
            alt="Youth Democratic Summit parliamentary chamber with curved wooden delegation desks, green upholstery, central Speaker's dais, and coffered dome ceiling"
            width={IMG_W}
            height={IMG_H}
            className="yds-photo-img"
            draggable={false}
          />

          {/* 1:1 Image-Locked SVG Table Hotspots (T01–T40) */}
          <svg
            viewBox={`0 0 ${IMG_W} ${IMG_H}`}
            preserveAspectRatio="xMidYMid slice"
            className="yds-photo-svg"
            aria-label="40 Interactive Parliamentary Delegation Tables (T01 to T40)"
          >
            {INITIAL_CHAMBER_TABLES.map((table) => {
              const isRegistered = registeredSet.has(table.id);
              const isSelected = !isRegistered && selectedTableId === table.id;
              const statusClass = isRegistered
                ? 'is-registered'
                : !isRegistrationOpen
                  ? 'is-unavailable'
                  : isSelected
                    ? 'is-selected'
                    : 'is-available';

              return (
                <g
                  key={table.id}
                  role="button"
                  tabIndex={isRegistrationOpen || isRegistered ? 0 : -1}
                  aria-label={
                    isRegistered
                      ? `Table ${table.id} — Already registered`
                      : !isRegistrationOpen
                        ? `Table ${table.id} — Unavailable`
                        : `Table ${table.id} — Press to register`
                  }
                  aria-disabled={!isRegistrationOpen && !isRegistered}
                  aria-pressed={isSelected}
                  className={`yds-table-group ${statusClass}`}
                  onClick={() => handleTableClick(table.id, table)}
                  onDoubleClick={() => focusTable(table)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleTableClick(table.id, table);
                    }
                  }}
                >
                  <polygon points={table.points} className="yds-table-poly" />
                  <rect
                    x={table.cx - 13}
                    y={table.cy - 7}
                    width={26}
                    height={14}
                    rx={3}
                    className="yds-table-badge-bg"
                  />
                  <text
                    x={table.cx}
                    y={table.cy + 2.5}
                    textAnchor="middle"
                    className="yds-table-badge-text yds-table-badge-text--sm"
                  >
                    {isRegistered ? `${table.id}✓` : table.id}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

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
            <Plus size={12} aria-hidden="true" /> EXTENDED GALLERY TIER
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
                  onClick={() => handleTableClick(id)}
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

      {/* Floating Bottom-Left Camera Controls + Instruction */}
      <div className="yds-overlay-bl">
        <div className="yds-3d-zoom-group" role="group" aria-label="Camera controls">
          <button
            type="button"
            className="yds-3d-ctrl-btn"
            onClick={() => zoomBy(0.45)}
            aria-label="Zoom in"
            title="Zoom in"
          >
            <ZoomIn size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="yds-3d-ctrl-btn"
            onClick={() => zoomBy(-0.45)}
            aria-label="Zoom out"
            title="Zoom out"
          >
            <ZoomOut size={16} aria-hidden="true" />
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

      {/* Floating Selected Table Information Panel */}
      {selectedTableId && !selectedIsRegistered && isRegistrationOpen && (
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

      {/* Occupied Table Alert */}
      {occupiedNotice && (
        <div className="yds-overlay-alert" role="alert">
          <Lock size={15} aria-hidden="true" />
          <span>{occupiedNotice}</span>
        </div>
      )}
    </section>
  );
}
