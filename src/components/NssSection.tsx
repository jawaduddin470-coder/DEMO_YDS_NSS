import { ExternalLink, HeartHandshake, Compass, Eye, Scale, Sparkles } from 'lucide-react';
import nssLogo from '@/assets/nss-mjcet-official.png';
import { NSS_CONFIG } from '@/config/nss';
import { useReveal } from '@/hooks/useReveal';

export function NssSection() {
  const reveal = useReveal<HTMLElement>(0.1);
  const valueIcons = {
    service: HeartHandshake,
    leadership: Compass,
    awareness: Eye,
    'civic-responsibility': Scale,
    empowerment: Sparkles,
  };

  return (
    <section
      id="nss"
      ref={reveal.ref}
      className={`section yds-nss-redesign yds-reveal ${reveal.visible ? 'is-visible' : ''}`}
      aria-label="NSS MJCET Institutional Overview"
    >
      {/* Pure Architectural Geometry & Sovereign Lighting (Image-Free) */}
      <div className="yds-nss-geo" aria-hidden="true">
        <div className="yds-nss-glow" />
        <div className="yds-nss-ring yds-nss-ring--1" />
        <div className="yds-nss-ring yds-nss-ring--2" />
        <span className="yds-nss-watermark">NOT ME, BUT YOU</span>
      </div>

      <div className="section-inner yds-nss-inner">
        {/* Topline Bar */}
        <div className="section-topline">
          <span>01 / ORGANISING INSTITUTION</span>
          <span>{NSS_CONFIG.sectionTopline}</span>
        </div>

        {/* Monumental Typographic Header */}
        <div className="yds-nss-header">
          <span className="eyebrow">THE INSTITUTION BEHIND THE MOVEMENT</span>
          <h2 className="yds-nss-monument-title">
            The Institution Behind
            <br />
            <em>the Movement.</em>
          </h2>
        </div>

        {/* Asymmetric Typographic & Glassmorphic Composition */}
        <div className="yds-nss-grid">
          {/* Left Glass Panel: Official Logo, Motto & Portal */}
          <div className="yds-nss-glass yds-nss-glass--identity">
            <div className="yds-nss-brand-row">
              <div className="yds-nss-logo-ring">
                <img
                  src={nssLogo}
                  alt="NSS MJCET — National Service Scheme Logo"
                  className="yds-nss-logo-img"
                  width={96}
                  height={96}
                  loading="eager"
                />
              </div>
              <div>
                <span className="yds-mono-tag">{NSS_CONFIG.subtitle}</span>
                <h3 className="yds-nss-name">{NSS_CONFIG.title}</h3>
                <p className="yds-nss-inst">{NSS_CONFIG.institution}</p>
              </div>
            </div>

            <div className="yds-nss-motto-band">
              <p className="yds-nss-tagline">{NSS_CONFIG.tagline}</p>
              <span className="yds-nss-motto">{NSS_CONFIG.motto}</span>
            </div>

            <p className="yds-nss-vision-copy">{NSS_CONFIG.vision.statement}</p>

            <a
              href={NSS_CONFIG.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="yds-nss-portal-btn"
              aria-label="Visit NSS MJCET Official Website"
            >
              <span>VISIT OFFICIAL NSS MJCET PORTAL</span>
              <ExternalLink size={14} />
            </a>
          </div>

          {/* Right Glass Panel: 5 Core Values & Closing Cadence */}
          <div className="yds-nss-glass yds-nss-glass--pillars">
            <span className="yds-mono-tag">INSTITUTIONAL PILLARS · {NSS_CONFIG.label.toUpperCase()}</span>

            <div className="yds-nss-values-list">
              {NSS_CONFIG.values.map((v, idx) => {
                const IconComp = valueIcons[v.id as keyof typeof valueIcons] || Sparkles;
                return (
                  <div key={v.id} className="yds-nss-value-row">
                    <span className="yds-nss-value-num">{String(idx + 1).padStart(2, '0')}</span>
                    <div className="yds-nss-value-icon">
                      <IconComp size={15} aria-hidden="true" />
                    </div>
                    <div className="yds-nss-value-copy">
                      <strong>{v.title}</strong>
                      <span>{v.description}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="yds-nss-cadence">
              <p>{NSS_CONFIG.closingStatement.lines.join(' ')}</p>
              <span>{NSS_CONFIG.closingStatement.subline}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
