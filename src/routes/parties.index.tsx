import { useCallback, useEffect, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { getPublicData } from '@/functions/public';
import {
  PartyConstellationStage,
  type PublicPartyRecord,
} from '@/components/PartyConstellationStage';
import { PartyDirectorySection } from '@/components/PartyDirectorySection';

export const Route = createFileRoute('/parties/')({
  head: () => ({
    meta: [
      { title: 'Political Parties — Youth Democratic Summit 2027 | NSS MJCET' },
      {
        name: 'description',
        content:
          'Explore the official parliamentary political parties of Youth Democratic Summit (YDS) by NSS MJCET in an interactive full-screen constellation and searchable directory.',
      },
      { property: 'og:title', content: 'Political Parties — Youth Democratic Summit 2027' },
      {
        property: 'og:description',
        content: 'Interactive political party constellation and directory for YDS.',
      },
      { property: 'og:type', content: 'website' },
    ],
  }),
  component: PartiesUniversePage,
});

function PartiesUniversePage() {
  const [selectedPartyId, setSelectedPartyId] = useState<string | null>(null);

  const publicDataQuery = useQuery({
    queryKey: ['public-data'],
    queryFn: () => getPublicData(),
    staleTime: 60_000,
    gcTime: 300_000,
    retry: 1,
  });

  const parties: PublicPartyRecord[] = publicDataQuery.data?.parties ?? [];

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const partyParam = params.get('party');
    if (partyParam) {
      setSelectedPartyId(partyParam);
    }
  }, []);

  const handleJumpToDirectory = useCallback(() => {
    document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleFocusInConstellation = useCallback((partyId: string) => {
    setSelectedPartyId(partyId);
    document.getElementById('constellation')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <main className="yds-parties-page">
      <PartyConstellationStage
        parties={parties}
        isLoading={publicDataQuery.isLoading}
        statusError={publicDataQuery.isError}
        selectedPartyId={selectedPartyId}
        onSelectParty={setSelectedPartyId}
        onJumpToDirectory={handleJumpToDirectory}
      />

      <PartyDirectorySection
        parties={parties}
        isLoading={publicDataQuery.isLoading}
        statusError={publicDataQuery.isError}
        selectedPartyId={selectedPartyId}
        onSelectParty={setSelectedPartyId}
        onFocusInConstellation={handleFocusInConstellation}
      />
    </main>
  );
}
