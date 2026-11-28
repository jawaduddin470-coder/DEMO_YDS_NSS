import { Link } from '@tanstack/react-router';
import { ArrowRight, Check, Landmark, Sparkles, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import chamberImg from '@/assets/parliament-chamber.jpg';
import ydsLogo from '@/assets/yds-logo.png';
import { YDS_CONFIG } from '@/config/yds';

interface RegistrationSuccessProps {
  applicationId: string;
  teamName: string;
  onReset: () => void;
}

export function RegistrationSuccess({
  applicationId,
  teamName,
  onReset,
}: RegistrationSuccessProps) {
  return (
    <div
      className="yds-success-shell"
      role="status"
      aria-live="polite"
      aria-label="Registration Confirmation"
    >
      {/* Architectural Chamber Backdrop */}
      <div className="yds-success-backdrop" aria-hidden="true">
        <img
          src={chamberImg}
          alt=""
          className="yds-success-bg-img"
          width={1920}
          height={1088}
        />
        <div className="yds-success-vignette" />
        {/* Subtle Gold Light Trails / Particles (CSS-only, disabled in reduced-motion) */}
        <span className="yds-gold-particle yds-gold-particle--1" />
        <span className="yds-gold-particle yds-gold-particle--2" />
        <span className="yds-gold-particle yds-gold-particle--3" />
      </div>

      {/* Frosted Glass Parliamentary Confirmation Card */}
      <div className="yds-success-card">
        <div className="yds-success-crest-row">
          <img
            src={ydsLogo}
            alt="Youth Democratic Summit Crest"
            className="yds-success-crest"
            width={56}
            height={56}
          />
          <span className="yds-success-check" aria-hidden="true">
            <Check size={24} strokeWidth={2.2} />
          </span>
        </div>

        <span className="yds-mono-tag">
          <Sparkles size={12} className="inline mr-1.5" aria-hidden="true" />
          OFFICIAL APPLICATION RECEIVED · {YDS_CONFIG.edition}
        </span>

        <h2 className="yds-success-title">Thank You for Registering!</h2>

        <p className="yds-success-message">
          Stay tuned. Your application will undergo the shortlisting process. You&apos;ll receive
          an email notification regarding your shortlisting status.
        </p>

        {/* Application Reference Box */}
        <div className="yds-success-ref-box">
          <div>
            <span className="yds-mono-tag">APPLICATION REFERENCE</span>
            <strong className="yds-success-app-id">{applicationId}</strong>
          </div>
          <div className="yds-success-meta-divider" aria-hidden="true" />
          <div>
            <span className="yds-mono-tag">TEMPORARY TEAM</span>
            <strong className="yds-success-team-name">{teamName}</strong>
          </div>
        </div>

        <div className="yds-success-composition">
          <div className="flex items-center gap-2 text-xs text-[rgba(247,242,231,0.85)]">
            <Users size={15} className="text-gold flex-none" aria-hidden="true" />
            <span>
              <strong>5-Member Delegation:</strong> {YDS_CONFIG.lsPerTeam} Lok Sabha +{' '}
              {YDS_CONFIG.rsPerTeam} Rajya Sabha MPs
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[rgba(247,242,231,0.72)] mt-1.5">
            <Landmark size={15} className="text-gold flex-none" aria-hidden="true" />
            <span>
              Submission does not guarantee selection. Official party allocation is announced after
              shortlisting by the YDS Organising Committee.
            </span>
          </div>
        </div>

        <div className="yds-success-actions">
          <Button asChild className="yds-success-primary-btn">
            <Link to="/">
              RETURN TO PARLIAMENT <ArrowRight size={15} />
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            className="yds-success-secondary-btn"
            onClick={onReset}
          >
            Submit Another Application
          </Button>
        </div>
      </div>
    </div>
  );
}
