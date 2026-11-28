import { lazy, Suspense, useEffect, useState } from 'react';

const ParliamentChamberHybrid3D = lazy(() => import('@/components/ParliamentChamberHybrid3D'));

interface ParliamentChamberProps {
  isRegistrationOpen: boolean;
  statusError?: boolean;
  statusLoading?: boolean;
  registeredTableIds?: string[];
  selectedTableId: string | null;
  onSelectTable: (tableId: string) => void;
  onProceedToForm: (tableId: string) => void;
}

export function ParliamentChamber(props: ParliamentChamberProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <section
        className="yds-register-fullscreen flex items-center justify-center"
        aria-label="Loading Parliamentary Chamber"
      >
        <span className="yds-mono-tag">INITIALISING PARLIAMENTARY CHAMBER…</span>
      </section>
    );
  }

  return (
    <Suspense
      fallback={
        <section
          className="yds-register-fullscreen flex items-center justify-center"
          aria-label="Loading Parliamentary Chamber"
        >
          <span className="yds-mono-tag">LOADING PARLIAMENTARY CHAMBER…</span>
        </section>
      }
    >
      <ParliamentChamberHybrid3D {...props} />
    </Suspense>
  );
}
