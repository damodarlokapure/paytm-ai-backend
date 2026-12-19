import React from 'react';
import EvidenceImage from './EvidenceImage.jsx';
import StatusBadge from './StatusBadge.jsx';

export default function EvidenceViewer({
  evidenceFiles,
  activeFileId,
  onSelectFile,
}) {
  const activeFile =
    evidenceFiles.find((f) => f.id === activeFileId) || evidenceFiles[0];
  const billFile = evidenceFiles.find((f) => f.type === 'bill' && f.extractedSummary);

  return (
    <section className="col-span-12 lg:col-span-5 bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md">
      <div className="flex items-center justify-between border-b border-outline pb-sm gap-sm">
        <h2 className="font-title text-title-md text-secondary">
          Original evidence viewer
        </h2>
        <StatusBadge label="Unaltered source files" tone="neutral" />
      </div>

      {evidenceFiles.length === 0 && (
        <div className="rounded-lg border border-outline bg-surface-canvas p-lg text-center font-body text-body-sm text-on-surface-muted">
          No evidence files have been attached to this claim yet.
        </div>
      )}

      {/* Active Evidence Display */}
      {activeFile && (
        <div className="rounded-lg border border-outline bg-surface-canvas overflow-hidden">
          <EvidenceImage
            src={activeFile.src}
            alt={activeFile.title}
            className="w-full h-72 object-cover"
            fallbackLabel={activeFile.originalFileName || activeFile.title}
            type={activeFile.type}
            mimeType={activeFile.originalMimeType}
          />
          <div className="p-md bg-surface border-t border-outline flex items-center justify-between gap-sm">
            <div className="min-w-0">
              <p className="font-title text-title-sm text-secondary truncate">
                {activeFile.title}
              </p>
              <p className="font-body text-body-sm text-on-surface-muted tabular-nums truncate">
                {activeFile.meta}
              </p>
            </div>
            <StatusBadge label={activeFile.tag || activeFile.type} tone="primary" />
          </div>
        </div>
      )}

      {/* Evidence File Switcher */}
      <div className="grid grid-cols-3 gap-sm">
        {evidenceFiles.map((file) => {
          const isActive = activeFile && activeFile.id === file.id;
          return (
            <button
              key={file.id}
              type="button"
              onClick={() => onSelectFile(file.id)}
              className={`p-sm rounded text-left transition-colors ${
                isActive
                  ? 'border-2 border-primary bg-primary-container/20'
                  : 'border border-outline bg-surface-canvas hover:border-primary'
              }`}
            >
              <EvidenceImage
                src={file.src}
                alt={file.label}
                className="w-full h-16 object-cover rounded mb-xs"
                fallbackLabel={file.originalFileName || file.label}
                type={file.type}
                mimeType={file.originalMimeType}
              />
              <p className="font-label text-label-sm text-secondary truncate">
                {file.label}
              </p>
            </button>
          );
        })}
      </div>

      {/* Merchant-Confirmed Extracted Info vs Original */}
      {billFile && (
        <div className="bg-surface-canvas rounded border border-outline p-md flex flex-col gap-xs">
          <p className="font-label text-label-sm text-secondary">
            Merchant-confirmed bill extraction ({billFile.label})
          </p>
          <p className="font-body text-body-sm text-on-surface-secondary tabular-nums">
            {billFile.extractedSummary}
          </p>
        </div>
      )}
    </section>
  );
}
