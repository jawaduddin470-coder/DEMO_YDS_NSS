import { useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRight, ArrowUp, Calendar, Flag, Search, Shield } from 'lucide-react';
import { PartyLogoAvatar } from '@/components/PartyLogoAvatar';
import {
  cleanPartyDescription,
  getAllianceAccent,
  normalizeClassification,
  type PublicPartyRecord,
} from '@/components/PartyConstellationStage';

interface PartyDirectorySectionProps {
  parties: PublicPartyRecord[];
  isLoading: boolean;
  statusError: boolean;
  selectedPartyId: string | null;
  onSelectParty: (partyId: string) => void;
  onFocusInConstellation: (partyId: string) => void;
}

export function PartyDirectorySection({
  parties,
  isLoading,
  statusError,
  selectedPartyId,
  onSelectParty,
  onFocusInConstellation,
}: PartyDirectorySectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [allianceFilter, setAllianceFilter] = useState<string>('ALL');

  const availableAlliances = useMemo(() => {
    const seen = new Set<string>();
    for (const party of parties) {
      seen.add(normalizeClassification(party.classification));
    }
    const preferredOrder = ['I.N.D.I.A', 'NDA', 'FEDERAL BLOCK', 'INDEPENDENT'];
    const ordered = preferredOrder.filter((a) => seen.has(a));
    for (const extra of seen) {
      if (!ordered.includes(extra)) ordered.push(extra);
    }
    return ['ALL', ...ordered];
  }, [parties]);

  const filteredParties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return parties.filter((party) => {
      const normAlliance = normalizeClassification(party.classification);
      if (allianceFilter !== 'ALL' && normAlliance !== allianceFilter) return false;
      if (!q) return true;
      return (
        party.name.toLowerCase().includes(q) ||
        (party.abbreviation?.toLowerCase().includes(q) ?? false) ||
        (party.ideology?.toLowerCase().includes(q) ?? false) ||
        normAlliance.toLowerCase().includes(q)
      );
    });
  }, [parties, searchQuery, allianceFilter]);

  const activeParty = useMemo(() => {
    if (filteredParties.length === 0) return null;
    return filteredParties.find((p) => p.id === selectedPartyId) ?? filteredParties[0]!;
  }, [filteredParties, selectedPartyId]);

  const activeAccent = activeParty ? getAllianceAccent(activeParty.classification) : null;
  const activeDescription = activeParty ? cleanPartyDescription(activeParty.historyDescription) : null;

  return (
    <section id="directory" className="yds-party-directory" aria-label="Political Party Directory">
      <div className="yds-party-directory-inner">
        {/* Directory Header */}
        <div className="yds-party-dir-head">
          <div>
            <span className="yds-party-dir-eyebrow">DYNAMIC PARLIAMENTARY REGISTRY</span>
            <h2 className="yds-party-dir-title">Political Party Directory</h2>
            <p className="yds-party-dir-lede">
              Search, filter, and inspect every registered parliamentary party from the Youth Democratic Summit
              database. Selecting any party highlights its emblem in the chamber constellation above.
            </p>
          </div>
          <div className="yds-party-dir-count">
            <span>{isLoading ? '…' : filteredParties.length}</span>
            <small>{filteredParties.length === 1 ? 'PARTY SHOWN' : 'PARTIES SHOWN'}</small>
          </div>
        </div>

        {/* Search & Alliance Filter Controls */}
        <div className="yds-party-controls">
          <label className="yds-party-search-wrap">
            <Search size={16} className="yds-party-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by party name, abbreviation, or ideology…"
              aria-label="Search political parties"
              className="yds-party-search-input"
            />
          </label>

          <div className="yds-party-filter-pills" role="tablist" aria-label="Filter by alliance">
            {availableAlliances.map((alliance) => {
              const isActive = allianceFilter === alliance;
              return (
                <button
                  key={alliance}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`yds-party-filter-pill ${isActive ? 'is-active' : ''}`}
                  onClick={() => setAllianceFilter(alliance)}
                >
                  {alliance === 'ALL' ? 'All Alliances' : alliance}
                </button>
              );
            })}
          </div>
        </div>

        {/* Offline / Empty / Split Editorial Stage */}
        {statusError ? (
          <div className="yds-party-dir-empty">
            <p>
              Database Offline — unable to load political party records from MongoDB. Please verify database
              connectivity.
            </p>
          </div>
        ) : isLoading ? (
          <div className="yds-party-dir-empty">
            <p>Loading parliamentary parties…</p>
          </div>
        ) : filteredParties.length === 0 ? (
          <div className="yds-party-dir-empty">
            <p>No political parties match your current search or alliance filter.</p>
            {(searchQuery || allianceFilter !== 'ALL') && (
              <button
                type="button"
                className="yds-party-secondary-btn"
                onClick={() => {
                  setSearchQuery('');
                  setAllianceFilter('ALL');
                }}
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="yds-party-split">
            {/* Left Roster List */}
            <div className="yds-party-roster" role="listbox" aria-label="Registered political parties">
              {filteredParties.map((party, idx) => {
                const isSelected = activeParty?.id === party.id;
                const accent = getAllianceAccent(party.classification);
                return (
                  <button
                    key={party.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`yds-party-row ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => onSelectParty(party.id)}
                  >
                    <span className="yds-party-row-index">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="yds-party-row-avatar">
                      <PartyLogoAvatar
                        logoId={party.logoId}
                        name={party.name}
                        abbreviation={party.abbreviation}
                        className="yds-party-row-img"
                      />
                    </span>
                    <span className="yds-party-row-body">
                      <span className="yds-party-row-top">
                        <strong>{party.name}</strong>
                        {party.abbreviation && <em>{party.abbreviation}</em>}
                      </span>
                      <span className="yds-party-row-sub">
                        {party.ideology || accent.label}
                      </span>
                    </span>
                    <span
                      className="yds-party-row-dot"
                      style={{ background: accent.color }}
                      title={accent.label}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            {/* Right Editorial Reading Stage */}
            {activeParty && activeAccent && (
              <article className="yds-party-editorial-card" aria-live="polite">
                <div className="yds-party-editorial-head">
                  <div className="yds-party-editorial-logo">
                    <PartyLogoAvatar
                      logoId={activeParty.logoId}
                      name={activeParty.name}
                      abbreviation={activeParty.abbreviation}
                      className="yds-party-editorial-img"
                    />
                  </div>
                  <div className="yds-party-editorial-titles">
                    <span
                      className="yds-party-alliance-chip"
                      style={{
                        color: activeAccent.color,
                        borderColor: `${activeAccent.color}55`,
                        background: `${activeAccent.color}18`,
                      }}
                    >
                      <Flag size={11} aria-hidden="true" />
                      {activeAccent.label}
                    </span>
                    <h3>{activeParty.name}</h3>
                    {activeParty.abbreviation && (
                      <p className="yds-party-editorial-abbr">{activeParty.abbreviation}</p>
                    )}
                  </div>
                </div>

                <div className="yds-party-editorial-meta">
                  {activeParty.ideology && (
                    <div className="yds-party-editorial-meta-item">
                      <Shield size={15} aria-hidden="true" />
                      <div>
                        <span>IDEOLOGY</span>
                        <strong>{activeParty.ideology}</strong>
                      </div>
                    </div>
                  )}
                  {activeParty.formationDate && (
                    <div className="yds-party-editorial-meta-item">
                      <Calendar size={15} aria-hidden="true" />
                      <div>
                        <span>FORMATION</span>
                        <strong>{activeParty.formationDate}</strong>
                      </div>
                    </div>
                  )}
                </div>

                <div className="yds-party-editorial-story">
                  <span className="yds-party-editorial-label">PARLIAMENTARY DOSSIER</span>
                  {activeDescription ? (
                    <p>{activeDescription}</p>
                  ) : (
                    <p className="is-muted">No description has been recorded for this party yet.</p>
                  )}
                </div>

                <div className="yds-party-editorial-actions">
                  <button
                    type="button"
                    className="yds-party-secondary-btn"
                    onClick={() => onFocusInConstellation(activeParty.id)}
                  >
                    <ArrowUp size={15} />
                    <span>Focus Emblem in Constellation</span>
                  </button>
                  <Link
                    to="/parties/$partyId"
                    params={{ partyId: activeParty.id }}
                    className="yds-selected-cta"
                    style={{ width: 'auto', paddingInline: 22 }}
                  >
                    <span>Open Full Party Dossier</span>
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </article>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
