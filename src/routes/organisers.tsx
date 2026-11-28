import { useRef, useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowDown, ArrowLeft, ArrowUpRight, Linkedin, Shield, Users } from 'lucide-react';
import { getPublicData } from '@/functions/public';
import { TeamPortraitFrame } from '@/components/TeamPortraitFrame';
import { useEditorialMotion } from '@/hooks/useEditorialMotion';
import { YDS_CONFIG } from '@/config/yds';
import teamRef1 from '@/assets/team-ref-1.jpg';
import teamRef2 from '@/assets/team-ref-2.jpg';
import teamRef3 from '@/assets/team-ref-3.jpg';
import teamRef4 from '@/assets/team-ref-4.jpg';

const REFERENCE_PORTRAITS = [teamRef1, teamRef2, teamRef3, teamRef4];

export const Route = createFileRoute('/organisers')({
  head: () => ({
    meta: [
      { title: 'Organising Committee — Youth Democratic Summit 2027 | NSS MJCET' },
      {
        name: 'description',
        content:
          'The Sovereign Circle — Meet the Organising Committee and Co-Organisers behind the Youth Democratic Summit (YDS) by NSS MJCET, Hyderabad.',
      },
      { property: 'og:title', content: 'Organising Committee — Youth Democratic Summit 2027' },
      { property: 'og:type', content: 'website' },
    ],
  }),
  component: OrganisersPage,
});

interface OrganiserRecord {
  id: string;
  name: string;
  designation: string;
  photoId: string | null;
  displayOrder: number;
  linkedinUrl: string | null;
}

function OrganisersPage() {
  const pageRef = useRef<HTMLElement>(null);
  const [activeCoOrgId, setActiveCoOrgId] = useState<string | null>(null);

  const publicDataQuery = useQuery({
    queryKey: ['public-data'],
    queryFn: () => getPublicData(),
    staleTime: 60_000,
    gcTime: 300_000,
    retry: 1,
  });

  const organisers: OrganiserRecord[] = publicDataQuery.data?.organisers ?? [];
  const coOrganisers: OrganiserRecord[] = publicDataQuery.data?.coOrganisers ?? [];
  const isLoading = publicDataQuery.isLoading;
  const isError = publicDataQuery.isError;
  const totalCount = organisers.length + coOrganisers.length;

  useEditorialMotion(pageRef, `${isLoading}-${isError}-${totalCount}`);

  const leadOrganiser = organisers[0] ?? null;

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main ref={pageRef} className="yds-sov-page">
      {/* Left Desktop Hierarchy Rail */}
      <nav className="yds-sov-rail" aria-label="Committee Hierarchy Navigation">
        <button type="button" onClick={() => scrollToSection('sovereign-dome')} className="yds-sov-rail-item">
          <span>00</span>
          <small>DOME</small>
        </button>
        <button type="button" onClick={() => scrollToSection('organisers-chamber')} className="yds-sov-rail-item">
          <span>01</span>
          <small>ORGANISERS</small>
        </button>
        {(coOrganisers.length > 0 || isError) && (
          <button type="button" onClick={() => scrollToSection('coorganisers-wing')} className="yds-sov-rail-item">
            <span>02</span>
            <small>CO-ORGANISERS</small>
          </button>
        )}
      </nav>

      {/* 00 — FULL-VIEWPORT MONUMENTAL OPENING */}
      <section id="sovereign-dome" className="yds-sov-hero">
        <div className="yds-sov-dome-bg" aria-hidden="true">
          <div className="yds-sov-dome-glow" />
          <div className="yds-sov-meridian yds-sov-meridian--1" />
          <div className="yds-sov-meridian yds-sov-meridian--2" />
          <div className="yds-sov-axis" />
        </div>

        <div className="yds-sov-hero-top">
          <Link to="/" className="yds-team-back-pill">
            <ArrowLeft size={15} />
            <span>Return to YDS</span>
          </Link>
          <span className="yds-team-status-pill">
            <span
              className={`yds-3d-dot ${isError ? 'is-closed' : isLoading ? 'is-loading' : 'is-open'}`}
              aria-hidden="true"
            />
            {isLoading
              ? 'Loading Secretariat…'
              : isError
                ? 'Database Offline'
                : (publicDataQuery.data as { previewMode?: boolean } | undefined)?.previewMode
                  ? `Preview Mode · ${totalCount} Sample Profiles`
                  : `${totalCount} ${totalCount === 1 ? 'Member' : 'Members'} Active`}
          </span>
        </div>

        {/* Monumental Typography Layered Behind Lead Portrait */}
        <div className="yds-sov-monument">
          <h1 className="yds-sov-headline" aria-label="The People Behind The Parliament">
            <span className="yds-line-mask">
              <span className="yds-sov-headline-line yds-sov-headline-line--top yds-line-inner" style={{ '--line-delay': '50ms' } as React.CSSProperties}>
                THE PEOPLE BEHIND
              </span>
            </span>
            <span className="yds-line-mask">
              <span className="yds-sov-headline-line yds-sov-headline-line--bot yds-line-inner" style={{ '--line-delay': '170ms' } as React.CSSProperties}>
                THE PARLIAMENT
              </span>
            </span>
          </h1>

          {/* Foreground Masked Portrait Subject */}
          <div className="yds-sov-hero-portrait" aria-hidden={!leadOrganiser}>
            <TeamPortraitFrame
              photoId={leadOrganiser?.photoId ?? null}
              fallbackSrc={REFERENCE_PORTRAITS[0]}
              alt={leadOrganiser ? leadOrganiser.name : 'Sovereign Parliamentary Reference Portrait'}
              className="yds-sov-hero-img"
            />
          </div>
        </div>

        {/* Lower Editorial Anchor */}
        <div className="yds-sov-hero-bottom">
          <div className="yds-sov-hero-caption">
            <span className="yds-team-eyebrow">01 / THE SOVEREIGN CIRCLE · NSS MJCET</span>
            <p>
              Architects of parliamentary protocol, diplomatic cadence, and deliberative leadership for{' '}
              {YDS_CONFIG.eventName}.
            </p>
          </div>
          <button
            type="button"
            className="yds-sov-scroll-btn"
            onClick={() => scrollToSection('organisers-chamber')}
          >
            <span>Enter Chamber</span>
            <ArrowDown size={15} />
          </button>
        </div>
      </section>

      {/* Mobile Compact Hierarchy Bar */}
      <div className="yds-sov-mobile-jump" aria-label="Section quick navigation">
        <button type="button" onClick={() => scrollToSection('organisers-chamber')}>
          01 Organisers
        </button>
        {(coOrganisers.length > 0 || isError) && (
          <button type="button" onClick={() => scrollToSection('coorganisers-wing')}>
            02 Co-Organisers
          </button>
        )}
      </div>

      {/* Loading / Offline / Live Organisers & Co-Organisers */}
      {isLoading ? (
        <section id="organisers-chamber" className="yds-sov-band">
          <div className="yds-sov-band-inner">
            <div className="yds-team-notice-glass">
              <Users size={22} className="text-amber-300" aria-hidden="true" />
              <p>Loading organising committee records from MongoDB…</p>
            </div>
          </div>
        </section>
      ) : isError || totalCount === 0 ? (
        <>
          <section id="organisers-chamber" className="yds-sov-band" aria-label="Organisers Registry Offline Preview">
            <div className="yds-sov-band-inner">
              <div className="yds-team-notice-glass" role={isError ? 'alert' : 'status'}>
                <Shield size={22} className="text-amber-300" aria-hidden="true" />
                <div>
                  <h2>{isError ? 'Database Offline — Secretariat Registry Unavailable' : 'No Organisers Published'}</h2>
                  <p>
                    {isError
                      ? 'Unable to connect to MongoDB. Displaying anonymous architectural portrait spreads using reference photography only — no member names, designations, or social links are fabricated.'
                      : 'No active organiser records are currently stored in the database.'}
                  </p>
                </div>
              </div>

              <div className="yds-sov-spreads">
                {REFERENCE_PORTRAITS.slice(0, 2).map((src, idx) => (
                  <article
                    key={idx}
                    data-editorial-reveal=""
                    className={`yds-sov-spread ${idx % 2 === 1 ? 'is-reversed' : ''}`}
                  >
                    <span className="yds-sov-watermark" aria-hidden="true">
                      SECRETARIAT
                    </span>
                    <div className="yds-sov-spread-media">
                      <img
                        src={src}
                        alt={`Architectural layout frame ${idx + 1}`}
                        loading="lazy"
                        decoding="async"
                        className="yds-sov-spread-img"
                      />
                    </div>
                    <div className="yds-sov-spread-meta">
                      <span className="yds-sov-index">FRAME {String(idx + 1).padStart(2, '0')}</span>
                      <span className="yds-sov-designation">ARCHITECTURAL LAYOUT PREVIEW</span>
                      <h2 className="yds-sov-name">Awaiting Live MongoDB Record</h2>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section id="coorganisers-wing" className="yds-sov-band yds-sov-band--alt" aria-label="Co-Organisers Layout Preview">
            <div className="yds-sov-band-inner">
              <div className="yds-sov-section-head">
                <span className="yds-team-eyebrow">02 / CO-ORGANISING WING</span>
                <h2>Staggered Wing Composition</h2>
              </div>
              <div className="yds-coorg-stagger">
                {REFERENCE_PORTRAITS.slice(2, 4).map((src, idx) => (
                  <article
                    key={idx}
                    data-editorial-reveal=""
                    className={`yds-coorg-pillar ${idx % 2 === 1 ? 'is-offset' : ''}`}
                  >
                    <span className="yds-coorg-num">{String(idx + 1).padStart(2, '0')}</span>
                    <div className="yds-coorg-media">
                      <img
                        src={src}
                        alt={`Co-organiser layout frame ${idx + 1}`}
                        loading="lazy"
                        decoding="async"
                        className="yds-coorg-img"
                      />
                    </div>
                    <div className="yds-coorg-caption">
                      <span>WING FRAME {String(idx + 1).padStart(2, '0')}</span>
                      <h3>Awaiting Live MongoDB Record</h3>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </>
      ) : (
        <>
          {/* Section 01: Organisers — Asymmetric Monumental Spreads */}
          {organisers.length > 0 && (
            <section id="organisers-chamber" className="yds-sov-band" aria-label="Organising Committee">
              <div className="yds-sov-band-inner">
                <div className="yds-sov-section-head">
                  <span className="yds-team-eyebrow">01 / ORGANISING COMMITTEE</span>
                  <h2>The Secretariat</h2>
                </div>

                <div className="yds-sov-spreads">
                  {organisers.map((member, idx) => {
                    const fallback = REFERENCE_PORTRAITS[idx % REFERENCE_PORTRAITS.length];
                    return (
                      <article
                        key={member.id}
                        data-editorial-reveal=""
                        className={`yds-sov-spread ${idx % 2 === 1 ? 'is-reversed' : ''}`}
                      >
                        <span className="yds-sov-watermark" aria-hidden="true">
                          {member.designation || 'ORGANISER'}
                        </span>
                        <div className="yds-sov-spread-media">
                          <TeamPortraitFrame
                            photoId={member.photoId}
                            fallbackSrc={fallback}
                            alt={member.name}
                            className="yds-sov-spread-img"
                          />
                        </div>
                        <div className="yds-sov-spread-meta">
                          <span className="yds-sov-index">
                            {String(idx + 1).padStart(2, '0')} / ORGANISER
                          </span>
                          {member.designation && (
                            <span className="yds-sov-designation">{member.designation}</span>
                          )}
                          <h3 className="yds-sov-name">{member.name}</h3>
                          {member.linkedinUrl && (
                            <a
                              href={member.linkedinUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="yds-sov-social-pill"
                            >
                              <Linkedin size={15} />
                              <span>LinkedIn Profile</span>
                              <ArrowUpRight size={14} />
                            </a>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* Section 02: Co-Organisers — Distinct Staggered Architectural Pillars */}
          {coOrganisers.length > 0 && (
            <section id="coorganisers-wing" className="yds-sov-band yds-sov-band--alt" aria-label="Co-Organising Committee">
              <div className="yds-sov-band-inner">
                <div className="yds-sov-section-head">
                  <span className="yds-team-eyebrow">02 / CO-ORGANISING WING</span>
                  <h2>The Co-Organisers</h2>
                </div>

                <div className="yds-coorg-stagger">
                  {coOrganisers.map((member, idx) => {
                    const fallback = REFERENCE_PORTRAITS[(idx + 2) % REFERENCE_PORTRAITS.length];
                    const isFocused = activeCoOrgId === member.id;
                    return (
                      <article
                        key={member.id}
                        data-editorial-reveal=""
                        className={`yds-coorg-pillar ${idx % 2 === 1 ? 'is-offset' : ''} ${
                          isFocused ? 'is-focused' : ''
                        }`}
                        onClick={() => setActiveCoOrgId(isFocused ? null : member.id)}
                      >
                        <span className="yds-coorg-num">{String(idx + 1).padStart(2, '0')}</span>
                        <div className="yds-coorg-media">
                          <TeamPortraitFrame
                            photoId={member.photoId}
                            fallbackSrc={fallback}
                            alt={member.name}
                            className="yds-coorg-img"
                          />
                        </div>
                        <div className="yds-coorg-caption">
                          {member.designation && <span>{member.designation}</span>}
                          <h3>{member.name}</h3>
                          {member.linkedinUrl && (
                            <a
                              href={member.linkedinUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="yds-coorg-link"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Linkedin size={14} />
                              <span>LinkedIn</span>
                              <ArrowUpRight size={13} />
                            </a>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}
