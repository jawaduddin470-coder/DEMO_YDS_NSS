import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Shield, Github, Linkedin, Users, ArrowRight, Search, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { getPublicData } from '@/functions/public';
import { YDS_CONFIG } from '@/config/yds';

type PublicDataResult = {
  resultsReleased: boolean;
  results: Array<{
    id: string;
    teamName: string;
    leaderName: string;
    collegeName: string;
    assignedPartyName: string | null;
  }>;
  parties: Array<{
    id: string;
    name: string;
    abbreviation: string | null;
    ideology: string | null;
    logoId: string | null;
    sortOrder: number;
    classification: string | null;
    formationDate: string | null;
    historyDescription: string | null;
  }>;
  sponsors: Array<{
    id: string;
    name: string;
    category: string;
    websiteUrl: string | null;
    logoId: string | null;
    displayOrder: number;
  }>;
  organisers: Array<{
    id: string;
    name: string;
    designation: string;
    photoId: string | null;
    displayOrder: number;
    linkedinUrl: string | null;
  }>;
  coOrganisers: Array<{
    id: string;
    name: string;
    designation: string;
    photoId: string | null;
    displayOrder: number;
    linkedinUrl: string | null;
  }>;
  developers: Array<{
    id: string;
    name: string;
    photoId: string | null;
    githubUrl: string | null;
    linkedinUrl: string | null;
    displayOrder: number;
  }>;
};

function Heading({
  n,
  tag,
  eyebrow,
  title,
  em,
  lede,
}: {
  n: string;
  tag: string;
  eyebrow: string;
  title: string;
  em: string;
  lede: string;
}) {
  return (
    <>
      <div className="section-topline">
        <span>{n}</span>
        <span>{tag}</span>
      </div>
      <span className="eyebrow">{eyebrow}</span>
      <h2>
        {title}
        <br />
        <em>{em}</em>
      </h2>
      <p className="public-lede">{lede}</p>
    </>
  );
}

/** Helper to build GridFS image URL from image ID */
function gridfsImageUrl(id: string | null | undefined): string | null {
  if (!id) return null;
  return `/api/images/${id}`;
}

export function PublicSections() {
  const [resultsSearch, setResultsSearch] = useState('');

  const publicData = useQuery<PublicDataResult>({
    queryKey: ['public-data'],
    queryFn: () => getPublicData(),
    staleTime: 60_000, // 1 minute
    gcTime: 300_000,
    retry: false,
  });

  const data = publicData.data;
  const isLoading = publicData.isLoading;
  const isError = publicData.isError;
  const isReleased = !isError && (data?.resultsReleased ?? false);
  const results = useMemo(() => data?.results ?? [], [data?.results]);
  const activeSponsors = data?.sponsors ?? [];

  const filteredResults = useMemo(() => {
    const q = resultsSearch.trim().toLowerCase();
    if (!q) return results;
    return results.filter(
      (r) =>
        r.teamName.toLowerCase().includes(q) ||
        r.leaderName.toLowerCase().includes(q) ||
        r.collegeName.toLowerCase().includes(q) ||
        (r.assignedPartyName?.toLowerCase().includes(q) ?? false),
    );
  }, [results, resultsSearch]);

  return (
    <>
      {/* SECTION 08: OFFICIAL RESULTS PORTAL */}
      <section id="results" className="section yds-results-portal">
        <div className="section-inner">
          <div className="section-topline">
            <span>08 / OFFICIAL RESULTS PORTAL</span>
            <span>
              {isLoading
                ? 'CHECKING REGISTRY'
                : isError
                  ? 'DATABASE OFFLINE'
                  : isReleased
                    ? 'OFFICIAL SELECTION PUBLISHED'
                    : 'SELECTION IN REVIEW'}
            </span>
          </div>

          <div className="yds-results-head">
            <div>
              <span className="eyebrow">PARLIAMENTARY SELECTION</span>
              <h2>
                Selected Delegations
                <br />
                <em>&amp; Party Allocations.</em>
              </h2>
              <p className="public-lede">
                Official selection and parliamentary party allocation portal for the Youth Democratic Summit.
              </p>
            </div>

            <div className="yds-results-status-badge" data-state={isError ? 'offline' : isReleased ? 'published' : 'pending'}>
              {isLoading ? (
                <>
                  <Clock size={14} aria-hidden="true" />
                  <span>Checking Portal…</span>
                </>
              ) : isError ? (
                <>
                  <AlertTriangle size={14} aria-hidden="true" />
                  <span>Database Offline</span>
                </>
              ) : isReleased ? (
                <>
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>{results.length} Selected Delegations</span>
                </>
              ) : (
                <>
                  <Shield size={14} aria-hidden="true" />
                  <span>
                    {(publicData.data as { previewMode?: boolean } | undefined)?.previewMode
                      ? 'Preview Mode'
                      : 'Pending Release'}
                  </span>
                </>
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="yds-results-glass-panel" role="status">
              <Clock size={28} className="text-amber-300" aria-hidden="true" />
              <h3>Checking Official Selection Registry…</h3>
              <p>Retrieving latest selection status from the parliamentary database.</p>
            </div>
          ) : isError ? (
            <div className="yds-results-glass-panel is-offline" role="alert">
              <AlertTriangle size={28} className="text-amber-300" aria-hidden="true" />
              <h3>Results Portal Unavailable — Database Offline</h3>
              <p>
                Unable to connect to the MongoDB selection registry right now. No placeholder or fabricated team
                allocations are displayed. Please try again once connectivity is restored.
              </p>
            </div>
          ) : !isReleased ? (
            <div className="yds-results-glass-panel" role="status">
              <Shield size={30} className="text-amber-300" aria-hidden="true" />
              <h3>Selection Results Pending Official Release</h3>
              <p>
                The YDS Selection Committee is reviewing submitted delegation applications. Official party
                allocations are scheduled for publication on <strong>{YDS_CONFIG.resultsDate}</strong>.
              </p>
            </div>
          ) : results.length > 0 ? (
            <div className="yds-results-published">
              <div className="yds-results-toolbar">
                <label className="yds-results-search-wrap">
                  <Search size={15} className="yds-results-search-icon" aria-hidden="true" />
                  <input
                    type="search"
                    value={resultsSearch}
                    onChange={(e) => setResultsSearch(e.target.value)}
                    placeholder="Filter by team, leader, college, or party…"
                    aria-label="Filter selected delegations"
                    className="yds-results-search-input"
                  />
                </label>
                <span className="yds-mono-tag">
                  SHOWING {filteredResults.length} OF {results.length}
                </span>
              </div>

              {filteredResults.length === 0 ? (
                <div className="yds-results-glass-panel">
                  <p>No selected delegations match your search filter.</p>
                </div>
              ) : (
                <div className="yds-results-list">
                  {filteredResults.map((r, idx) => (
                    <article className="yds-result-dossier" key={r.id}>
                      <span className="yds-result-num">{String(idx + 1).padStart(2, '0')}</span>
                      <div className="yds-result-main">
                        <span className="yds-result-party">
                          {r.assignedPartyName ?? 'PARTY ALLOCATION IN PROGRESS'}
                        </span>
                        <h3>{r.teamName}</h3>
                        <p>
                          {r.leaderName}
                          {r.collegeName ? ` · ${r.collegeName}` : ''}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="yds-results-glass-panel">
              <Shield size={28} className="text-amber-300" aria-hidden="true" />
              <h3>Selection Results Published</h3>
              <p>No accepted delegations are currently published in the registry.</p>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 09: PARTIES — Redesigned Homepage Editorial Callout to /parties */}
      <section id="parties" className="section yds-parties-home-section">
        <div className="section-inner">
          <div className="yds-parties-callout">
            <div className="yds-parties-callout-copy">
              <div className="section-topline">
                <span>09 / PARLIAMENTARY PARTIES</span>
                <span>UNIFIED CHAMBER REGISTRY</span>
              </div>
              <span className="eyebrow">THE HOUSE</span>
              <h2>
                The Political Parties
                <br />
                <em>of the Summit.</em>
              </h2>
              <p className="public-lede">
                Every selected 5-member delegation represents one of the Summit&apos;s parliamentary parties across
                Lok Sabha and Rajya Sabha proceedings. Explore each party&apos;s ideology, alliance, and dossier inside
                the dedicated chamber universe.
              </p>
            </div>
            <div className="yds-parties-callout-action">
              <Link to="/parties" className="yds-parties-callout-btn">
                <span>Explore Political Parties Universe</span>
                <ArrowRight size={19} className="yds-parties-callout-arrow" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 10: SPONSORS */}
      <section id="sponsors" className="section public-section">
        <div className="section-inner">
          <Heading
            n="10 / SPONSORS & PARTNERS"
            tag="COLLABORATION"
            eyebrow="SUPPORTED BY"
            title="Our Sponsors"
            em="& Institutional Partners."
            lede="The partners and patron institutions who make the Youth Democratic Summit possible."
          />

          {activeSponsors.length > 0 ? (
            <div className="sponsors-grid">
              {activeSponsors.map((s) => (
                <a
                  className="sponsor-card"
                  key={s.id}
                  href={s.websiteUrl ?? undefined}
                  target={s.websiteUrl ? '_blank' : undefined}
                  rel="noreferrer"
                >
                  <div className="sponsor-card-header">
                    <span className="sponsor-card-badge">{s.category?.toUpperCase() || 'OFFICIAL SPONSOR'}</span>
                    {s.websiteUrl && <span className="sponsor-card-external"><ExternalLink size={13} /></span>}
                  </div>
                  <div className="sponsor-card-logo-box">
                    {s.logoId ? (
                      <img
                        src={gridfsImageUrl(s.logoId)!}
                        alt={`${s.name} logo`}
                        className="sponsor-card-logo"
                        loading="lazy"
                      />
                    ) : (
                      <div className="sponsor-card-text-fallback">{s.name}</div>
                    )}
                  </div>
                  <div className="sponsor-card-footer">
                    <h3 className="sponsor-card-name">{s.name}</h3>
                    {s.websiteUrl ? (
                      <span className="sponsor-card-action">Visit Website ↗</span>
                    ) : (
                      <span className="sponsor-card-partner-label">Official Summit Partner</span>
                    )}
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <div className="sponsors-grid">
              {[
                { name: 'MJCET Hyderabad', tier: 'Host Institution' },
                { name: 'NSS MJCET Chapter', tier: 'Organising Unit' },
                { name: 'Patrons & Partners', tier: 'Associate Partner' },
                { name: 'Community Media', tier: 'Outreach Partner' },
              ].map((item, idx) => (
                <article className="sponsor-card" key={idx}>
                  <div className="sponsor-card-header">
                    <span className="sponsor-card-badge">{item.tier.toUpperCase()}</span>
                  </div>
                  <div className="sponsor-card-logo-box">
                    <div className="sponsor-card-text-fallback">{item.name}</div>
                  </div>
                  <div className="sponsor-card-footer">
                    <h3 className="sponsor-card-name">{item.name}</h3>
                    <span className="sponsor-card-partner-label">Official Partner for YDS 2026</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function CommunitySections() {
  const publicData = useQuery<PublicDataResult>({
    queryKey: ['public-data'],
    queryFn: () => getPublicData(),
    staleTime: 60_000,
    gcTime: 300_000,
  });

  const data = publicData.data;
  const organisers = data?.organisers ?? [];
  const coOrganisers = data?.coOrganisers ?? [];

  return (
    <>
      {/* SECTION 12: ORGANISERS */}
      {organisers.length > 0 && (
        <section id="organisers" className="section public-section alt">
          <div className="section-inner">
            <Heading
              n="12 / ORGANISERS"
              tag="NSS MJCET · YDS 2026"
              eyebrow="ORGANISING COMMITTEE"
              title="The Organisers"
              em="behind the Summit."
              lede="The dedicated team behind Youth Democratic Summit 2026, organised under the National Service Scheme at MJCET, Hyderabad."
            />
            <div className="people-grid">
              {organisers.map((o) => (
                <div className="people-card" key={o.id}>
                  <div className="people-card-photo-wrap">
                    {o.photoId ? (
                      <img
                        src={gridfsImageUrl(o.photoId)!}
                        alt={o.name}
                        className="people-card-photo"
                        loading="lazy"
                      />
                    ) : (
                      <div className="people-card-photo-placeholder">
                        <Users size={36} strokeWidth={1} />
                      </div>
                    )}
                    <div className="people-card-overlay">
                      <p className="people-card-role">{o.designation}</p>
                      <h3 className="people-card-name">{o.name}</h3>
                    </div>
                    {o.linkedinUrl && (
                      <a
                        href={o.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="people-card-linkedin"
                        aria-label={`${o.name} on LinkedIn`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Linkedin size={16} strokeWidth={2} />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 13: CO-ORGANISERS */}
      {coOrganisers.length > 0 && (
        <section id="co-organisers" className="section public-section">
          <div className="section-inner">
            <Heading
              n="13 / CO-ORGANISERS"
              tag="NSS MJCET · YDS 2026"
              eyebrow="CO-ORGANISING COMMITTEE"
              title="The Co-Organisers"
              em="& Support Team."
              lede="The co-organisers and support committee members who make Youth Democratic Summit 2026 a reality."
            />
            <div className="people-grid">
              {coOrganisers.map((o) => (
                <div className="people-card" key={o.id}>
                  <div className="people-card-photo-wrap">
                    {o.photoId ? (
                      <img
                        src={gridfsImageUrl(o.photoId)!}
                        alt={o.name}
                        className="people-card-photo"
                        loading="lazy"
                      />
                    ) : (
                      <div className="people-card-photo-placeholder">
                        <Users size={36} strokeWidth={1} />
                      </div>
                    )}
                    <div className="people-card-overlay">
                      <p className="people-card-role">{o.designation}</p>
                      <h3 className="people-card-name">{o.name}</h3>
                    </div>
                    {o.linkedinUrl && (
                      <a
                        href={o.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="people-card-linkedin"
                        aria-label={`${o.name} on LinkedIn`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Linkedin size={16} strokeWidth={2} />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

export function DevelopersSection() {
  const publicData = useQuery<PublicDataResult>({
    queryKey: ['public-data'],
    queryFn: () => getPublicData(),
    staleTime: 60_000,
    gcTime: 300_000,
  });

  const developers = publicData.data?.developers ?? [];

  if (developers.length === 0) return null;

  return (
    <section id="developers" className="section public-section alt">
      <div className="section-inner">
        <div className="section-topline">
          <span>14 / DEVELOPERS</span>
          <span>BUILT WITH CARE</span>
        </div>
        <span className="eyebrow">DEVELOPED BY</span>
        <h2>The Developers<br /><em>of YDS 2026.</em></h2>
        <div className="developers-grid">
          {developers.map((dev) => (
            <div className="developer-card" key={dev.id}>
              <h3 className="developer-name">{dev.name}</h3>
              <div className="developer-links">
                {dev.githubUrl ? (
                  <a href={dev.githubUrl} target="_blank" rel="noreferrer" className="developer-link">
                    <Github size={16} />
                    <span>GitHub</span>
                  </a>
                ) : (
                  <span className="developer-link-placeholder"><Github size={16} /> GitHub</span>
                )}
                {dev.linkedinUrl ? (
                  <a href={dev.linkedinUrl} target="_blank" rel="noreferrer" className="developer-link">
                    <Linkedin size={16} />
                    <span>LinkedIn</span>
                  </a>
                ) : (
                  <span className="developer-link-placeholder"><Linkedin size={16} /> LinkedIn</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
