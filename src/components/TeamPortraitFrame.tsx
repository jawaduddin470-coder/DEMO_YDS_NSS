import { useState } from 'react';
import { Users } from 'lucide-react';

interface TeamPortraitFrameProps {
  photoId: string | null | undefined;
  fallbackSrc?: string | undefined;
  alt: string;
  className?: string | undefined;
}

export function TeamPortraitFrame({
  photoId,
  fallbackSrc,
  alt,
  className = '',
}: TeamPortraitFrameProps) {
  const [gridfsFailed, setGridfsFailed] = useState(false);

  if (photoId && !gridfsFailed) {
    return (
      <img
        src={`/api/images/${photoId}`}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={className}
        onError={() => setGridfsFailed(true)}
      />
    );
  }

  if (fallbackSrc) {
    return (
      <img
        src={fallbackSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={className}
      />
    );
  }

  return (
    <div className="yds-portrait-placeholder" aria-hidden="true">
      <Users size={42} strokeWidth={1.1} />
    </div>
  );
}
