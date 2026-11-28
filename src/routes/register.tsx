import { useRef, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { X } from 'lucide-react';
import { RegistrationForm } from '@/components/RegistrationForm';
import { ParliamentChamber } from '@/components/ParliamentChamber';
import { useQuery } from '@tanstack/react-query';
import { getPublicAnnouncement } from '@/functions/announcement';
import { RegistrationClosedNotice } from '@/components/PostponementBanner';

export const Route = createFileRoute('/register')({
  head: () => ({
    meta: [
      { title: 'Register Your Team — Youth Democratic Summit 2026 | NSS MJCET' },
      {
        name: 'description',
        content:
          'Official 5-member team registration portal for the Youth Democratic Summit (YDS 2026) organised by NSS MJCET, Hyderabad. Free registration. Limited seats.',
      },
      { property: 'og:title', content: 'Register Your Team — Youth Democratic Summit 2026 | NSS MJCET' },
      {
        property: 'og:description',
        content:
          'Official team application portal for YDS 2026. Exactly 5 members per team. Free registration.',
      },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: 'https://www.ydsnssmjcet.in/register' },
      { property: 'og:image', content: 'https://www.ydsnssmjcet.in/yds-logo.png' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: 'Register Your Team — YDS 2026 | NSS MJCET' },
      {
        name: 'twitter:description',
        content: 'Form your 5-member team and register for the Youth Democratic Summit 2026.',
      },
      { name: 'twitter:image', content: 'https://www.ydsnssmjcet.in/yds-logo.png' },
    ],
    links: [
      { rel: 'canonical', href: 'https://www.ydsnssmjcet.in/register' },
    ],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  const dossierRef = useRef<HTMLDivElement>(null);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [dossierOpen, setDossierOpen] = useState(false);

  // Fetch registration status from the backend
  const announcementQuery = useQuery({
    queryKey: ['public-announcement'],
    queryFn: () => getPublicAnnouncement(),
    staleTime: 60_000,
    retry: 2,
  });

  const freshStatus = announcementQuery.data?.freshRegistrationStatus ?? 'NOT_OPEN';
  const statusError = announcementQuery.isError;
  const statusLoading = announcementQuery.isLoading;
  const isRegistrationOpen = !statusLoading && !statusError && freshStatus === 'OPEN';

  const handleSelectTable = (tableId: string) => {
    setSelectedTableId(tableId);
  };

  const handleProceedToForm = (tableId: string) => {
    setSelectedTableId(tableId);
    setDossierOpen(true);
  };

  return (
    <div className="yds-register-fullscreen">
      {/* Full-Viewport 100vw × 100dvh 3D Parliament Chamber */}
      <ParliamentChamber
        isRegistrationOpen={isRegistrationOpen}
        statusError={statusError}
        statusLoading={statusLoading}
        selectedTableId={selectedTableId}
        onSelectTable={handleSelectTable}
        onProceedToForm={handleProceedToForm}
      />

      {/* Unified 5-Member Registration Dossier Drawer (opens when user clicks Continue to Registration) */}
      {dossierOpen && (
        <div
          className="yds-dossier-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Team Registration Dossier"
        >
          <div
            className="yds-dossier-backdrop"
            onClick={() => setDossierOpen(false)}
            aria-hidden="true"
          />
          <div className="yds-dossier-sheet" ref={dossierRef}>
            <div className="yds-dossier-sheet-head">
              <span className="yds-mono-tag">
                {selectedTableId
                  ? `TABLE ${selectedTableId} · 5-MEMBER TEAM DOSSIER`
                  : '5-MEMBER TEAM DOSSIER'}
              </span>
              <button
                type="button"
                className="yds-dossier-close"
                onClick={() => setDossierOpen(false)}
                aria-label="Return to 3D Parliament Chamber"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="yds-dossier-sheet-body">
              {isRegistrationOpen ? (
                <RegistrationForm
                  selectedTableId={selectedTableId}
                  registrationDeadlineOverride={announcementQuery.data?.registrationDeadlineOverride ?? null}
                  previewMode={Boolean((announcementQuery.data as { previewMode?: boolean } | undefined)?.previewMode)}
                />
              ) : (
                <RegistrationClosedNotice
                  freshStatus={freshStatus}
                  announcement={announcementQuery.data?.announcement ?? null}
                  revisedDates={announcementQuery.data?.revisedDates ?? null}
                  revisedVenue={announcementQuery.data?.revisedVenue ?? null}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
