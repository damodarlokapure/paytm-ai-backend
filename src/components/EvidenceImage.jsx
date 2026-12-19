import React, { useEffect, useState } from 'react';
import { ExternalLink, FileText, Image as ImageIcon } from 'lucide-react';

export default function EvidenceImage({
  src,
  alt,
  className = 'w-full h-48 object-cover',
  fallbackLabel = 'Document Preview',
  type = 'photo',
  mimeType = null,
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const isPdf =
    mimeType === 'application/pdf' ||
    (typeof src === 'string' && /\.pdf(?:$|\?)/i.test(src));

  if (isPdf && src) {
    return (
      <div
        className={`${className} bg-surface-subtle flex flex-col items-center justify-center gap-xs text-secondary p-md text-center`}
      >
        <FileText className="w-8 h-8 text-secondary" aria-hidden="true" />
        <span className="font-label text-label-sm text-on-surface-secondary max-w-full truncate">
          {fallbackLabel || 'PDF Document'}
        </span>
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-xs font-label text-label-sm text-secondary underline mt-xs"
        >
          <span>Open PDF</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    );
  }

  if (!src || failed) {
    return (
      <div
        className={`${className} bg-surface-subtle flex flex-col items-center justify-center gap-xs text-secondary p-md text-center`}
        role="img"
        aria-label={alt}
      >
        {type === 'bill' ? (
          <FileText className="w-7 h-7 text-secondary" aria-hidden="true" />
        ) : (
          <ImageIcon className="w-7 h-7 text-secondary" aria-hidden="true" />
        )}
        <span className="text-label-sm text-on-surface-secondary">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
