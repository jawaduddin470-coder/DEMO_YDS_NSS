import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowDown, ArrowLeft, ArrowRight, Calendar, Flag, Shield, Sparkles, X } from 'lucide-react';
import logo from '@/assets/nss-logo.png';
import { PartyLogoAvatar } from '@/components/PartyLogoAvatar';

export interface PublicPartyRecord {
  id: string;
  name: string;
  abbreviation: string | null;
  ideology: string | null;
  logoId: string | null;
  sortOrder: number;
  classification: string | null;
  formationDate: string | null;
  historyDescription: string | null;
}

export function normalizeClassification(raw: string | null | undefined): string {
  if (!raw) return 'INDEPENDENT';
  const trimmed = raw.trim();
  if (!trimmed) return 'INDEPENDENT';
  if (trimmed === 'INC' || trimmed === 'I.N.C') return 'I.N.D.I.A';
  return trimmed;
}

export function getAllianceAccent(classification: string | null | undefined): {
  label: string;
  color: string;
  glow: string;
} {
  const norm = normalizeClassification(classification);
  switch (norm) {
    case 'I.N.D.I.A':
      return { label: 'I.N.D.I.A', color: '#34D399', glow: 'rgba(19, 136, 8, 0.42)' };
    case 'NDA':
      return { label: 'NDA', color: '#FBBF24', glow: 'rgba(255, 153, 51, 0.42)' };
    case 'FEDERAL BLOCK':
      return { label: 'FEDERAL BLOCK', color: '#60A5FA', glow: 'rgba(59, 130, 246, 0.42)' };
    case 'INDEPENDENT':
      return { label: 'INDEPENDENT', color: '#CBD5E1', glow: 'rgba(148, 163, 184, 0.34)' };
    default:
      return { label: norm, color: '#C69B4B', glow: 'rgba(198, 155, 75, 0.4)' };
  }
}

export function cleanPartyDescription(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw
    .replace(/\bINC\b/g, 'I.N.D.I.A')
    .replace(/\bI\.N\.C\b/g, 'I.N.D.I.A')
    .replace(/\r?\n/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return cleaned.length > 0 ? cleaned : null;
}

interface ConstellationNode {
  xPct: number;
  yPct: number;
  depth: 0 | 1 | 2;
  durationSec: number;
  delaySec: number;
  driftX: number;
  driftY: number;
  parallaxFactor: number;
}

function computeConstellationNodes(count: number, isMobile: boolean): ConstellationNode[] {
  if (count <= 0) return [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const xRadius = isMobile ? 37 : 41;
  const yRadius = isMobile ? 27 : 31;
  const centerY = isMobile ? 49 : 50;

  return Array.from({ length: count }, (_, idx) => {
    const t = count === 1 ? 0 : (idx + 0.5) / count;
    const r = count === 1 ? 0 : Math.sqrt(t);
    const theta = idx * goldenAngle + 0.35;

    const xPct = Math.max(8, Math.min(92, 50 + Math.cos(theta) * r * xRadius));
    const yPct = Math.max(17, Math.min(82, centerY + Math.sin(theta) * r * yRadius));

    const depth = (idx % 3) as 0 | 1 | 2;
    const durationSec = 7.5 + (idx % 5) * 1.35;
    const delaySec = -((idx * 1.7) % durationSec);
    const driftX = (idx % 2 === 0 ? 1 : -1) * (5 + (idx % 4) * 2.5);
    const driftY = (idx % 3 === 0 ? -1 : 1) * (6 + (idx % 3) * 3);
    const parallaxFactor = depth === 0 ? 22 : depth === 1 ? 14 : 7;

    return { xPct, yPct, depth, durationSec, delaySec, driftX, driftY, parallaxFactor };
  });
}

interface PartyConstellationStageProps {
  parties: PublicPartyRecord[];
  isLoading: boolean;
  statusError: boolean;
  selectedPartyId: string | null;
  onSelectParty: (partyId: string | null) => void;
  onJumpToDirectory: () => void;
}

export function PartyConstellationStage({
  parties,
  isLoading,
  statusError,
  selectedPartyId,
  onSelectParty,
  onJumpToDirectory,
}: PartyConstellationStageProps) {
  const stageRef = useRef<HTMLElement>(null);
  const [hoveredPartyId, setHoveredPartyId] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (reducedMotion || coarsePointer) return;

    let rafId = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        el.style.setProperty('--px', nx.toFixed(3));
        el.style.setProperty('--py', ny.toFixed(3));
      });
    };

    const onPointerLeave = () => {
      cancelAnimationFrame(rafId);
      el.style.setProperty('--px', '0');
      el.style.setProperty('--py', '0');
    };

    el.addEventListener('pointermove', onPointerMove, { passive: true });
    el.addEventListener('pointerleave', onPointerLeave);
    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  const nodes = useMemo(
    () => computeConstellationNodes(parties.length, isMobile),
    [parties.length, isMobile],
  );

  const selectedParty = useMemo(
    () => parties.find((p) => p.id === selectedPartyId) ?? null,
    [parties, selectedPartyId],
  );

  const selectedAccent = selectedParty ? getAllianceAccent(selectedParty.classification) : null;
  const selectedDescription = selectedParty ? cleanPartyDescription(selectedParty.historyDescription) : null;

  return (
    <section
      id="constellation"
      ref={stageRef}
      className="yds-party-stage"
      aria-label="Youth Democratic Summit Political Party Constellation"
    >
      {/* Architectural Dome Atmosphere */}
      <div className="yds-party-atmosphere" aria-hidden="true">
        <div className="yds-party-dome-glow" />
        <div className="yds-party-ring yds-party-ring--1" />
        <div className="yds-party-ring yds-party-ring--2" />
        <div className="yds-party-ring yds-party-ring--3" />
      </div>

      {/* Top Overlay Bar */}
      <header className="yds-overlay-top">
        <div className="yds-overlay-tl">
          <Link to="/" className="yds-glass-back" aria-label="Return to Youth Democratic Summit homepage">
            <ArrowLeft size={15} />
            <img src={logo} alt="NSS MJCET" width={22} height={22} />
            <span className="yds-glass-brand">YDS PARLIAMENT · PARTIES</span>
          </Link>
          <span className="yds-glass-status">
            <span
              className={`yds-3d-dot ${
                statusError ? 'is-closed' : isLoading ? 'is-loading' : 'is-open'
              }`}
              aria-hidden="true"
            />
            {isLoading
              ? 'Loading Registry…'
              : statusError
                ? 'Database Offline'
                : `${parties.length} ${parties.length === 1 ? 'Party' : 'Parties'} Active`}
          </span>
        </div>

        <div className="yds-overlay-tr">
          <div className="yds-party-legend" aria-label="Alliance colour legend">
            <span className="yds-party-legend-item">
              <span className="yds-party-legend-dot" style={{ background: '#34D399' }} />
              I.N.D.I.A
            </span>
            <span className="yds-party-legend-item">
              <span className="yds-party-legend-dot" style={{ background: '#FBBF24' }} />
              NDA
            </span>
            <span className="yds-party-legend-item">
              <span className="yds-party-legend-dot" style={{ background: '#60A5FA' }} />
              Federal Block
            </span>
            <span className="yds-party-legend-item">
              <span className="yds-party-legend-dot" style={{ background: '#CBD5E1' }} />
              Independent
            </span>
          </div>
        </div>
      </header>

      {/* Center Header Title (shown behind active constellation only) */}
      {!isLoading && !statusError && parties.length > 0 && (
        <div className="yds-party-stage-heading">
          <span className="yds-party-stage-eyebrow">PARLIAMENTARY REPRESENTATION</span>
          <h1 className="yds-party-stage-title">The Political Parties</h1>
        </div>
      )}

      {/* Offline / Loading / Empty States */}
      {isLoading && (
        <div className="yds-party-empty-glass" role="status">
          <Sparkles size={22} className="text-amber-300" aria-hidden="true" />
          <p>Retrieving parliamentary party registry from database…</p>
        </div>
      )}

      {!isLoading && statusError && (
        <div className="yds-party-empty-glass" role="alert">
          <h2>Party Registry Unavailable</h2>
          <p>
            Unable to connect to the MongoDB party registry (Database Offline). No placeholder or fabricated party
            records are displayed.
          </p>
          <Link to="/" className="yds-selected-cta" style={{ width: 'auto', paddingInline: 20 }}>
            <span>Return to YDS Homepage</span>
          </Link>
        </div>
      )}

      {!isLoading && !statusError && parties.length === 0 && (
        <div className="yds-party-empty-glass" role="status">
          <h2>No Political Parties Published</h2>
          <p>No party records are currently stored in the database registry.</p>
        </div>
      )}

      {/* Floating Political Party Emblems */}
      {!isLoading && !statusError && parties.length > 0 && (
        <div className="yds-party-constellation-layer" role="list" aria-label="Floating political party logos">
          {parties.map((party, index) => {
            const node = nodes[index]!;
            const accent = getAllianceAccent(party.classification);
            const isSelected = selectedPartyId === party.id;
            const isHovered = hoveredPartyId === party.id;
            const isDimmed = Boolean(selectedPartyId) && !isSelected && !isHovered;

            return (
              <div
                key={party.id}
                role="listitem"
                className={`yds-party-orbit yds-party-orbit--d${node.depth} ${isSelected ? 'is-selected' : ''} ${
                  isHovered ? 'is-hovered' : ''
                } ${isDimmed ? 'is-dimmed' : ''}`}
                style={
                  {
                    left: `${node.xPct}%`,
                    top: `${node.yPct}%`,
                    '--float-dur': `${node.durationSec}s`,
                    '--float-delay': `${node.delaySec}s`,
                    '--drift-x': `${node.driftX}px`,
                    '--drift-y': `${node.driftY}px`,
                    '--p-factor': `${node.parallaxFactor}px`,
                    '--alliance-color': accent.color,
                    '--alliance-glow': accent.glow,
                  } as React.CSSProperties
                }
              >
                <button
                  type="button"
                  className="yds-party-orb"
                  aria-label={`${party.name}${party.abbreviation ? ` (${party.abbreviation})` : ''} — ${accent.label}`}
                  aria-pressed={isSelected}
                  onMouseEnter={() => setHoveredPartyId(party.id)}
                  onMouseLeave={() => setHoveredPartyId((cur) => (cur === party.id ? null : cur))}
                  onFocus={() => setHoveredPartyId(party.id)}
                  onBlur={() => setHoveredPartyId((cur) => (cur === party.id ? null : cur))}
                  onClick={() => onSelectParty(isSelected ? null : party.id)}
                >
                  <span className="yds-party-orb-ring" aria-hidden="true" />
                  <span className="yds-party-orb-inner">
                    <PartyLogoAvatar
                      logoId={party.logoId}
                      name={party.name}
                      abbreviation={party.abbreviation}
                      className="yds-party-orb-img"
                    />
                  </span>
                </button>

                {/* Hover / Focus / Selected Nameplate */}
                <div className="yds-party-tooltip" aria-hidden={!isHovered && !isSelected}>
                  <span className="yds-party-tooltip-name">{party.name}</span>
                  {party.abbreviation && (
                    <span className="yds-party-tooltip-abbr">{party.abbreviation}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Selected Party Frosted-Glass Spotlight Dossier */}
      {selectedParty && selectedAccent && (
        <aside className="yds-party-dossier-overlay" aria-label={`Selected party dossier: ${selectedParty.name}`}>
          <div className="yds-selected-head">
            <div className="yds-party-dossier-identity">
              <div className="yds-party-dossier-avatar">
                <PartyLogoAvatar
                  logoId={selectedParty.logoId}
                  name={selectedParty.name}
                  abbreviation={selectedParty.abbreviation}
                  className="yds-party-dossier-avatar-img"
                />
              </div>
              <div>
                <span
                  className="yds-party-alliance-chip"
                  style={{
                    color: selectedAccent.color,
                    borderColor: `${selectedAccent.color}55`,
                    background: `${selectedAccent.color}18`,
                  }}
                >
                  <Flag size={11} aria-hidden="true" />
                  {selectedAccent.label}
                </span>
                <h2>{selectedParty.name}</h2>
                {selectedParty.abbreviation && (
                  <span className="yds-party-dossier-abbr">{selectedParty.abbreviation}</span>
                )}
              </div>
            </div>
            <button
              type="button"
              className="yds-selected-close"
              aria-label="Close party spotlight"
              onClick={() => onSelectParty(null)}
            >
              <X size={15} />
            </button>
          </div>

          <div className="yds-party-dossier-meta">
            {selectedParty.ideology && (
              <div className="yds-selected-meta">
                <Shield size={14} aria-hidden="true" />
                <span>{selectedParty.ideology}</span>
              </div>
            )}
            {selectedParty.formationDate && (
              <div className="yds-selected-meta">
                <Calendar size={14} aria-hidden="true" />
                <span>Formed: {selectedParty.formationDate}</span>
              </div>
            )}
          </div>

          {selectedDescription && (
            <p className="yds-party-dossier-desc">{selectedDescription}</p>
          )}

          <div className="yds-party-dossier-actions">
            <Link
              to="/parties/$partyId"
              params={{ partyId: selectedParty.id }}
              className="yds-selected-cta"
            >
              <span>Open Full Party Dossier</span>
              <ArrowRight size={15} />
            </Link>
            <button type="button" className="yds-party-secondary-btn" onClick={onJumpToDirectory}>
              <span>Inspect in Directory</span>
              <ArrowDown size={14} />
            </button>
          </div>
        </aside>
      )}

      {/* Bottom Scroll Cue & Prompt */}
      <div className="yds-party-stage-footer">
        <span className="yds-party-stage-hint">
          {selectedParty
            ? `Viewing ${selectedParty.name}`
            : 'Hover or click any floating emblem to inspect its parliamentary dossier'}
        </span>
        <button type="button" className="yds-party-scroll-cue" onClick={onJumpToDirectory}>
          <span>Explore Full Directory</span>
          <ArrowDown size={14} />
        </button>
      </div>
    </section>
  );
}
