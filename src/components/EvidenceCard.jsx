import React from 'react';
import { ExternalLink, FileText } from 'lucide-react';
import EvidenceImage from './EvidenceImage.jsx';
import StatusBadge from './StatusBadge.jsx';

export default function EvidenceCard({
  categoryLabel,
  categoryTone,
  sourceLabel,
  onOpenSource,
  description,
  hint,
  thumbnailFile,
  billFile,
  borderedWarning = false,
}) {
  return (
    <article
      className={`bg-surface rounded-lg border p-lg shadow-sm flex flex-col gap-sm ${
        borderedWarning ? 'border-warning' : 'border-outline'
      }`}
    >
      <div className="flex items-center justify-between gap-sm flex-wrap">
        <StatusBadge label={categoryLabel} tone={categoryTone} />
        {onOpenSource ? (
          <button
            type="button"
            onClick={onOpenSource}
            className="font-label text-label-sm text-secondary underline whitespace-nowrap"
          >
            Source: {sourceLabel}
          </button>
        ) : sourceLabel ? (
          <span className="font-label text-label-sm text-on-surface-muted">
            Source: {sourceLabel}
          </span>
        ) : null}
      </div>

      <p className="font-body text-body-md text-on-surface">{description}</p>

      {hint && (
        <p className="font-body text-body-sm text-on-warning-container">{hint}</p>
      )}

      {thumbnailFile && (
        <button
          type="button"
          onClick={onOpenSource}
          className="flex items-center gap-md p-sm rounded border border-outline bg-surface-canvas text-left hover:border-primary transition-colors"
        >
          <EvidenceImage
            src={thumbnailFile.src}
            alt={thumbnailFile.title}
            className="w-14 h-14 rounded object-cover shrink-0"
            fallbackLabel={thumbnailFile.label}
            type={thumbnailFile.type}
          />
          <div className="min-w-0">
            <p className="font-title text-title-sm text-secondary truncate">
              {thumbnailFile.title}
            </p>
            <p className="font-body text-body-sm text-on-surface-muted">
              Tap to inspect original photo
            </p>
          </div>
        </button>
      )}

      {billFile && (
        <button
          type="button"
          onClick={onOpenSource}
          className="flex items-center justify-between p-sm rounded border border-outline bg-surface-canvas text-left hover:border-primary transition-colors"
        >
          <div className="flex items-center gap-sm min-w-0">
            <FileText className="w-5 h-5 text-secondary shrink-0" aria-hidden="true" />
            <span className="font-title text-title-sm text-secondary truncate">
              {billFile.title}
            </span>
          </div>
          <ExternalLink className="w-[18px] h-[18px] text-on-surface-muted shrink-0" aria-hidden="true" />
        </button>
      )}
    </article>
  );
}
