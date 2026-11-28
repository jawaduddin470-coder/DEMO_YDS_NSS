import { useEffect, useRef, useState } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Menu, X, Landmark, Compass } from 'lucide-react';
import logo from '@/assets/nss-logo.png';
import { YDS_CONFIG } from '@/config/yds';
import { getPublicAnnouncement } from '@/functions/announcement';
import { RegistrationNoticeModal } from '@/components/PostponementBanner';

export interface FloatingNavLink {
  code: string;
  label: string;
  subtitle: string;
  href: string;
  chamber?: 'lok-sabha' | 'rajya-sabha' | 'sovereign';
}

interface FloatingNavProps {
  isRegOpen?: boolean;
  onOpenNotice?: () => void;
}

const NAV_LINKS: FloatingNavLink[] = [
  { code: '01', label: 'NSS MJCET', subtitle: 'Organising Institution', href: '#nss', chamber: 'sovereign' },
  { code: '02', label: 'Summit Details', subtitle: 'Dates, Venue & Quorum', href: '#schedule', chamber: 'sovereign' },
  { code: '03', label: 'YDS Structure', subtitle: 'Bicameral Procedure & Journey', href: '/structure', chamber: 'lok-sabha' },
  { code: '04', label: 'Political Parties', subtitle: 'Parliamentary Party Registry', href: '/parties', chamber: 'rajya-sabha' },
  { code: '05', label: 'Results', subtitle: 'Official Selection & Allocation', href: '#results', chamber: 'lok-sabha' },
  { code: '06', label: 'Sponsors', subtitle: 'Institutional Partners', href: '#sponsors', chamber: 'sovereign' },
  { code: '07', label: 'Organisers', subtitle: 'Secretariat & Leadership', href: '/organisers', chamber: 'sovereign' },
];

const SCROLL_DELTA_THRESHOLD = 10;
const TOP_PIN_THRESHOLD = 40;

export function FloatingNav({ isRegOpen: isRegOpenProp, onOpenNotice }: FloatingNavProps) {
  const [open, setOpen] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);
  const [internalNoticeOpen, setInternalNoticeOpen] = useState(false);
  const lastScrollYRef = useRef(0);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isHomePage = pathname === '/';
  const isImmersiveRoute = pathname === '/register' || pathname === '/parties';

  const announcementQuery = useQuery({
    queryKey: ['public-announcement'],
    queryFn: () => getPublicAnnouncement(),
    staleTime: 60_000,
    retry: 1,
    enabled: isRegOpenProp === undefined,
  });

  const announcementData = announcementQuery.data;
  const isRegOpen =
    isRegOpenProp ?? announcementData?.freshRegistrationStatus === 'OPEN';

  const handleNoticeOpen = () => {
    if (onOpenNotice) {
      onOpenNotice();
    } else {
      setInternalNoticeOpen(true);
    }
  };

  // Reset visibility when route changes
  useEffect(() => {
    lastScrollYRef.current = typeof window !== 'undefined' ? window.scrollY : 0;
    setHiddenOnScroll(false);
    setScrolledPastHero(lastScrollYRef.current > 120);
  }, [pathname]);

  // Global scroll-direction listener with jitter threshold
  useEffect(() => {
    const onScroll = () => {
      const currentY = Math.max(0, window.scrollY);
      setScrolledPastHero(currentY > 120);

      if (currentY <= TOP_PIN_THRESHOLD || open) {
        setHiddenOnScroll(false);
        lastScrollYRef.current = currentY;
        return;
      }

      const delta = currentY - lastScrollYRef.current;
      if (Math.abs(delta) < SCROLL_DELTA_THRESHOLD) {
        return;
      }

      setHiddenOnScroll(delta > 0);
      lastScrollYRef.current = currentY;
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeRef.current?.focus();
    }, 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleClose = () => {
    setOpen(false);
    window.setTimeout(() => triggerRef.current?.focus(), 40);
  };

  return (
    <>
      {/* Floating Parliamentary Control Pill */}
      <div
        className={[
          'yds-float-nav',
          scrolledPastHero ? 'yds-float-nav--scrolled' : '',
          hiddenOnScroll && !open ? 'yds-float-nav--hidden' : '',
          isImmersiveRoute ? 'yds-float-nav--compact' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        role="region"
        aria-label="Summit Navigation Controls"
      >
        {!isImmersiveRoute && (
          <>
            {isHomePage ? (
              <a
                href="#top"
                className="yds-float-brand"
                aria-label="Youth Democratic Summit — Back to top"
              >
                <img
                  src={logo}
                  alt="NSS MJCET"
                  className="yds-float-logo"
                  width={34}
                  height={34}
                />
                <span className="yds-float-brand-text">
                  <span className="yds-float-brand-title">YDS</span>
                  <span className="yds-float-brand-sub">NSS MJCET</span>
                </span>
              </a>
            ) : (
              <Link
                to="/"
                className="yds-float-brand"
                aria-label="Youth Democratic Summit — Homepage"
              >
                <img
                  src={logo}
                  alt="NSS MJCET"
                  className="yds-float-logo"
                  width={34}
                  height={34}
                />
                <span className="yds-float-brand-text">
                  <span className="yds-float-brand-title">YDS</span>
                  <span className="yds-float-brand-sub">NSS MJCET</span>
                </span>
              </Link>
            )}

            <div className="yds-float-divider" aria-hidden="true" />
          </>
        )}

        <div className="yds-float-actions">
          {!isImmersiveRoute &&
            (isRegOpen ? (
              <Link to="/register" className="yds-float-cta">
                <span>REGISTER</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            ) : (
              <button
                type="button"
                className="yds-float-cta"
                onClick={handleNoticeOpen}
              >
                <span>NOTICE</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            ))}

          <button
            ref={triggerRef}
            type="button"
            className="yds-float-menu-btn"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
            aria-controls="yds-parliament-overlay"
            onClick={() => setOpen(true)}
          >
            <Menu size={16} aria-hidden="true" />
            <span>MENU</span>
          </button>
        </div>
      </div>

      {/* Full-Screen Layered Glass Navigation Overlay */}
      {open && (
        <div
          id="yds-parliament-overlay"
          className="yds-nav-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Parliamentary Summit Navigation"
        >
          <div
            className="yds-nav-backdrop"
            onClick={handleClose}
            aria-hidden="true"
          />

          <div className="yds-nav-panel">
            {/* Top Bar inside Overlay */}
            <div className="yds-nav-header">
              <div className="yds-nav-crest">
                <img src={logo} alt="NSS MJCET Logo" width={40} height={40} className="brand-logo" />
                <div>
                  <span className="yds-mono-tag">NATIONAL YOUTH PARLIAMENT SIMULATION</span>
                  <p className="yds-nav-crest-title">{YDS_CONFIG.eventName}</p>
                </div>
              </div>

              <button
                ref={closeRef}
                type="button"
                className="yds-nav-close"
                onClick={handleClose}
                aria-label="Close navigation menu (Escape)"
              >
                <span className="yds-mono-tag hidden sm:inline">ESC</span>
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            {/* Main Navigation Grid */}
            <div className="yds-nav-body">
              <nav className="yds-nav-list" aria-label="Primary sections">
                {NAV_LINKS.map((item, idx) => {
                  const style = { '--stagger': `${idx * 45}ms` } as React.CSSProperties;
                  const inner = (
                    <>
                      <span className="yds-nav-code">{item.code}</span>
                      <span className="yds-nav-text">
                        <span className="yds-nav-label">{item.label}</span>
                        <span className="yds-nav-sub">{item.subtitle}</span>
                      </span>
                      <ArrowRight size={16} className="yds-nav-arrow" aria-hidden="true" />
                    </>
                  );

                  if (item.href.startsWith('/')) {
                    return (
                      <Link
                        key={item.label}
                        to={item.href}
                        className={`yds-nav-link yds-nav-link--${item.chamber || 'sovereign'}`}
                        style={style}
                        onClick={() => setOpen(false)}
                      >
                        {inner}
                      </Link>
                    );
                  }

                  if (!isHomePage && item.href.startsWith('#')) {
                    return (
                      <Link
                        key={item.label}
                        to="/"
                        hash={item.href.slice(1)}
                        className={`yds-nav-link yds-nav-link--${item.chamber || 'sovereign'}`}
                        style={style}
                        onClick={() => setOpen(false)}
                      >
                        {inner}
                      </Link>
                    );
                  }

                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      className={`yds-nav-link yds-nav-link--${item.chamber || 'sovereign'}`}
                      style={style}
                      onClick={() => setOpen(false)}
                    >
                      {inner}
                    </a>
                  );
                })}
              </nav>

              {/* Architectural Chamber Summary Column */}
              <aside className="yds-nav-aside" aria-label="Summit Overview">
                <div className="yds-nav-aside-card">
                  <div className="yds-nav-aside-head">
                    <Landmark size={18} className="text-gold" aria-hidden="true" />
                    <span className="yds-mono-tag">BICAMERAL CHAMBER</span>
                  </div>
                  <h3 className="yds-nav-aside-title">
                    Two Houses.<br />
                    <em>One Sovereign Forum.</em>
                  </h3>
                  <div className="yds-chamber-legend">
                    <div className="yds-chamber-badge yds-chamber-badge--ls">
                      <span className="yds-chamber-dot" aria-hidden="true" />
                      <div>
                        <strong>Lok Sabha</strong>
                        <span>{YDS_CONFIG.lokSabhaSeats} MPs · House of the People</span>
                      </div>
                    </div>
                    <div className="yds-chamber-badge yds-chamber-badge--rs">
                      <span className="yds-chamber-dot" aria-hidden="true" />
                      <div>
                        <strong>Rajya Sabha</strong>
                        <span>{YDS_CONFIG.rajyaSabhaSeats} MPs · Council of States</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="yds-nav-aside-card yds-nav-aside-card--cta">
                  <div className="yds-nav-aside-head">
                    <Compass size={18} className="text-gold" aria-hidden="true" />
                    <span className="yds-mono-tag">DELEGATION PORTAL</span>
                  </div>
                  <p className="yds-nav-aside-copy">
                    {YDS_CONFIG.dates} · {YDS_CONFIG.venue}
                  </p>
                  {isRegOpen ? (
                    <Link
                      to="/register"
                      className="yds-nav-primary-btn"
                      onClick={() => setOpen(false)}
                    >
                      <span>REGISTER YOUR 5-MEMBER TEAM</span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className="yds-nav-primary-btn"
                      onClick={() => {
                        setOpen(false);
                        handleNoticeOpen();
                      }}
                    >
                      <span>VIEW OFFICIAL SUMMIT NOTICE</span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </aside>
            </div>

            {/* Overlay Footer */}
            <div className="yds-nav-footer">
              <span>{YDS_CONFIG.organizerFullName}</span>
              <span className="yds-mono-tag">HYDERABAD · TELANGANA</span>
            </div>
          </div>
        </div>
      )}

      {announcementData && (
        <RegistrationNoticeModal
          open={internalNoticeOpen}
          onOpenChange={setInternalNoticeOpen}
          data={announcementData}
        />
      )}
    </>
  );
}
