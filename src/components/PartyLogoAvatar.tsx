import { useState } from 'react';

export interface PartyLogoAvatarProps {
  logoId: string | null | undefined;
  name: string;
  abbreviation?: string | null | undefined;
  className?: string;
}

function getPartyMonogram(name: string, abbreviation?: string | null): string {
  if (abbreviation && abbreviation.trim().length > 0) {
    return abbreviation.trim().slice(0, 4).toUpperCase();
  }
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0]![0] ?? ''}${words[1]![0] ?? ''}`.toUpperCase();
  }
  return name.trim().slice(0, 2).toUpperCase() || 'YP';
}

export function PartyLogoAvatar({
  logoId,
  name,
  abbreviation,
  className = '',
}: PartyLogoAvatarProps) {
  const [failedLogoId, setFailedLogoId] = useState<string | null>(null);
  const showImage = Boolean(logoId) && failedLogoId !== logoId;

  if (showImage && logoId) {
    return (
      <img
        src={`/api/images/${logoId}`}
        alt={`${name} logo`}
        loading="lazy"
        className={className}
        onError={() => setFailedLogoId(logoId)}
      />
    );
  }

  return (
    <span className="yds-party-monogram" aria-hidden="true">
      {getPartyMonogram(name, abbreviation)}
    </span>
  );
}
