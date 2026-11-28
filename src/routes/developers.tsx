import { useRef } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowDown, ArrowLeft, ArrowUpRight, Code2, Github, Linkedin, Terminal } from 'lucide-react';
import { getPublicData } from '@/functions/public';
import { TeamPortraitFrame } from '@/components/TeamPortraitFrame';
import { useEditorialMotion } from '@/hooks/useEditorialMotion';
import teamRef1 from '@/assets/team-ref-1.jpg';
import teamRef2 from '@/assets/team-ref-2.jpg';
import teamRef3 from '@/assets/team-ref-3.jpg';
import teamRef4 from '@/assets/team-ref-4.jpg';

const REFERENCE_PORTRAITS = [teamRef3, teamRef4, teamRef1, teamRef2];
const STAGE_VARIANTS = ['monolith', 'offset', 'wide'] as const;

export const Route = createFileRoute('/developers')({
  head: () => ({
    meta: [
      { title: 'Developers — Youth Democratic Summit 2027 | NSS MJCET' },
      {
        name: 'description',
        content:
          'The Digital Engineering Core — Meet the platform authors behind the Youth Democratic Summit (YDS) digital parliamentary architecture.',
      },
      { property: 'og:title', content: 'Developers — Youth Democratic Summit 2027' },
      { property: 'og:type', content: 'website' },
    ],
  }),
  component: DevelopersPage,
});

interface DeveloperRecord {
  id: string;
  name: string;
  photoId: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  displayOrder: number;
}

function DevelopersPage() {
  const pageRef = useRef<HTMLElement>(null);

  const publicDataQuery = useQuery({
    queryKey: ['public-data'],
    queryFn: () => getPublicData(),
    staleTime: 60_000,
    gcTime: 300_000,
    retry: 1,
  });

  const developers: DeveloperRecord[] = publicDataQuery.data?.developers ?? [];
  const isLoading = publicDataQuery.isLoading;
  const isError = publicDataQuery.isError;

  useEditorialMotion(pageRef, `${isLoading}-${isError}-${developers.length}`);

  const leadDev = developers[0] ?? null;

  const scrollToAuthors = () => {
    document.getElementById('engineering-authors')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main ref={pageRef} className="yds-eng-page">
      {/* 00 — FULL-VIEWPORT DIGITAL ENGINEERING CORE HERO */}
      <section className="yds-eng-hero">
        <div className="yds-eng-grid-bg" aria-hidden="true" />
        <div className="yds-eng-glow" aria-hidden="true" />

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
              ? 'Loading Engineering Registry…'
              : isError
                ? 'Database Offline'
                : (publicDataQuery.data as { previewMode?: boolean } | undefined)?.previewMode
                  ? `Preview Mode · ${developers.length} Sample Profiles`
                  : `${developers.length} ${developers.length === 1 ? 'Author' : 'Authors'} Active`}
          </span>
        </div>

        <div className="yds-eng-hero-stage">
          <div className="yds-eng-hero-copy">
            <span className="yds-eng-telemetry">
              <Terminal size={13} aria-hidden="true" />
              SYS.CORE // YDS-2027 · DIGITAL CHAMBER ARCHITECTURE
            </span>
            <h1 className="yds-eng-headline">
              <span className="yds-line-mask">
                <span className="yds-line-inner" style={{ '--line-delay': '40ms' } as React.CSSProperties}>
                  THE DIGITAL
                </span>
              </span>
              <span className="yds-line-mask">
                <span className="yds-line-inner" style={{ '--line-delay': '130ms' } as React.CSSProperties}>
                  <span>ENGINEERING</span>
                </span>
              </span>
              <span className="yds-line-mask">
                <span className="yds-line-inner" style={{ '--line-delay': '220ms' } as React.CSSProperties}>
                  CORE
                </span>
              </span>
            </h1>
            <p className="yds-eng-lede">
              Architecting the interactive 3D parliamentary chamber, real-time delegation portal, and GridFS media
              infrastructure for the Youth Democratic Summit.
            </p>
            <button type="button" className="yds-eng-scroll-btn" onClick={scrollToAuthors}>
              <span>Inspect System Authors</span>
              <ArrowDown size={15} />
            </button>
          </div>

          {/* Right-Anchored Chamfered Portrait Monolith */}
          <div className="yds-eng-hero-monolith" aria-hidden={!leadDev}>
            <div className="yds-eng-monolith-frame">
              <TeamPortraitFrame
                photoId={leadDev?.photoId ?? null}
                fallbackSrc={REFERENCE_PORTRAITS[0]}
                alt={leadDev ? leadDev.name : 'Engineering Core Reference Frame'}
                className="yds-eng-monolith-img"
              />
            </div>
            <span className="yds-eng-coord">NODE 00 // CHAMBER CORE</span>
          </div>
        </div>
      </section>

      {/* 01 — VARIABLE ASYMMETRIC AUTHOR COMPOSITIONS */}
      <section id="engineering-authors" className="yds-eng-band" aria-label="Platform Engineering Authors">
        <div className="yds-eng-band-inner">
          {isLoading ? (
            <div className="yds-team-notice-glass">
              <Code2 size={22} className="text-emerald-400" aria-hidden="true" />
              <p>Loading developer profiles from MongoDB…</p>
            </div>
          ) : isError || developers.length === 0 ? (
            <>
              <div className="yds-team-notice-glass" role={isError ? 'alert' : 'status'}>
                <Terminal size={22} className="text-emerald-400" aria-hidden="true" />
                <div>
                  <h2>{isError ? 'Database Offline — Developer Registry Unavailable' : 'No Developers Published'}</h2>
                  <p>
                    {isError
                      ? 'Unable to connect to MongoDB. Displaying asymmetric architectural frames using reference photography only — no developer names or profiles are fabricated.'
                      : 'No developer records are currently stored in the database.'}
                  </p>
                </div>
              </div>

              <div className="yds-eng-stages">
                {REFERENCE_PORTRAITS.slice(0, 2).map((src, idx) => {
                  const variant = STAGE_VARIANTS[idx % STAGE_VARIANTS.length]!;
                  return (
                    <article
                      key={idx}
                      data-editorial-reveal=""
                      className={`yds-eng-stage yds-eng-stage--${variant}`}
                    >
                      <span className="yds-eng-watermark" aria-hidden="true">
                        SYS.0{idx + 1}
                      </span>
                      <div className="yds-eng-stage-media">
                        <img
                          src={src}
                          alt={`Engineering layout frame ${idx + 1}`}
                          loading="lazy"
                          decoding="async"
                          className="yds-eng-stage-img"
                        />
                      </div>
                      <div className="yds-eng-stage-info">
                        <span className="yds-eng-telemetry">SYSTEM FRAME 0{idx + 1}</span>
                        <h2 className="yds-eng-author-name">Awaiting Live MongoDB Record</h2>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="yds-eng-stages">
              {developers.map((dev, idx) => {
                const variant = STAGE_VARIANTS[idx % STAGE_VARIANTS.length]!;
                const fallback = REFERENCE_PORTRAITS[idx % REFERENCE_PORTRAITS.length];
                return (
                  <article
                    key={dev.id}
                    data-editorial-reveal=""
                    className={`yds-eng-stage yds-eng-stage--${variant}`}
                  >
                    <span className="yds-eng-watermark" aria-hidden="true">
                      SYS.{String(idx + 1).padStart(2, '0')}
                    </span>

                    <div className="yds-eng-stage-media">
                      <TeamPortraitFrame
                        photoId={dev.photoId}
                        fallbackSrc={fallback}
                        alt={dev.name}
                        className="yds-eng-stage-img"
                      />
                    </div>

                    <div className="yds-eng-stage-info">
                      <span className="yds-eng-telemetry">
                        AUTHOR {String(idx + 1).padStart(2, '0')} // PLATFORM ARCHITECTURE
                      </span>
                      <h2 className="yds-eng-author-name">{dev.name}</h2>

                      <div className="yds-dev-links-row">
                        {dev.githubUrl && (
                          <a
                            href={dev.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="yds-dev-pill-link"
                          >
                            <Github size={15} />
                            <span>GitHub</span>
                            <ArrowUpRight size={13} />
                          </a>
                        )}
                        {dev.linkedinUrl && (
                          <a
                            href={dev.linkedinUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="yds-dev-pill-link"
                          >
                            <Linkedin size={15} />
                            <span>LinkedIn</span>
                            <ArrowUpRight size={13} />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
