import React, { useRef } from 'react';
import { Camera, CheckCircle2, FileText, ScanLine, Upload } from 'lucide-react';
import EvidenceImage from './EvidenceImage.jsx';
import StatusBadge from './StatusBadge.jsx';

export default function BillUpload({
  previewImage,
  previewMimeType = null,
  selectedFileName = '',
  processingStatus,
  onFileSelected,
  onSampleScan,
}) {
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  const handleInputChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    onFileSelected({
      file,
      fileName: file.name,
      mimeType: file.type,
      fileSizeBytes: file.size,
      previewUrl: objectUrl,
    });
    e.target.value = '';
  };

  return (
    <>
      {/* Camera / Upload Area */}
      <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md">
        <div className="border-2 border-dashed border-primary/50 bg-primary-container/20 rounded-lg p-lg flex flex-col items-center text-center gap-sm">
          <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
            <ScanLine className="w-[26px] h-[26px]" aria-hidden="true" />
          </div>
          <p className="font-title text-title-sm text-secondary">
            Photograph or upload supplier bill
          </p>
          <p className="font-body text-body-sm text-on-surface-secondary">
            Upload a bill image or PDF. Demo fields are pre-filled for your review until live AI extraction is connected.
          </p>

          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleInputChange}
            className="hidden"
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf"
            onChange={handleInputChange}
            className="hidden"
          />

          <div className="w-full grid grid-cols-2 gap-sm pt-xs">
            <button
              type="button"
              onClick={() => {
                onSampleScan?.();
                cameraInputRef.current?.click();
              }}
              className="inline-flex items-center justify-center gap-xs min-h-[48px] px-md rounded bg-primary text-on-primary font-label text-label-md hover:bg-primary-container transition-colors"
            >
              <Camera className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Scan bill</span>
            </button>
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-xs min-h-[48px] px-md rounded bg-surface text-secondary border border-outline-strong font-label text-label-md hover:bg-surface-subtle transition-colors"
            >
              <Upload className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Upload from gallery</span>
            </button>
          </div>
        </div>

        {/* Processing State */}
        <div className="bg-surface-canvas rounded-lg border border-outline p-md flex flex-col gap-sm">
          <div className="flex items-center justify-between gap-sm">
            <span className="font-title text-title-sm text-secondary">
              {processingStatus === 'processing'
                ? 'Preparing simulated bill draft...'
                : 'Simulated extraction — please review and correct'}
            </span>
            <StatusBadge label="Simulated draft" tone="warning" />
          </div>
          <div className="grid grid-cols-3 gap-xs">
            <div className="flex items-center gap-xs">
              <CheckCircle2 className="w-4 h-4 text-on-success-container shrink-0" aria-hidden="true" />
              <span className="font-label text-label-sm text-on-surface-secondary truncate">
                Reading document
              </span>
            </div>
            <div className="flex items-center gap-xs">
              <CheckCircle2 className="w-4 h-4 text-on-success-container shrink-0" aria-hidden="true" />
              <span className="font-label text-label-sm text-on-surface-secondary truncate">
                Extracting items
              </span>
            </div>
            <div className="flex items-center gap-xs">
              <CheckCircle2 className="w-4 h-4 text-on-success-container shrink-0" aria-hidden="true" />
              <span className="font-label text-label-sm text-on-surface-secondary truncate">
                Organizing details
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Original Evidence Preview */}
      <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md">
        <div className="flex items-center justify-between gap-sm">
          <div className="flex items-center gap-xs">
            <FileText className="w-[18px] h-[18px] text-secondary" aria-hidden="true" />
            <h2 className="font-title text-title-md text-secondary">
              Original bill evidence
            </h2>
          </div>
          <StatusBadge
            label={
              previewMimeType === 'application/pdf'
                ? 'Uploaded PDF'
                : selectedFileName
                  ? 'Uploaded file'
                  : 'Sample preview'
            }
            tone="neutral"
          />
        </div>
        <div className="rounded-lg border border-outline overflow-hidden bg-surface-canvas">
          <EvidenceImage
            src={previewImage}
            alt="Original uploaded purchase bill"
            className="w-full h-48 object-cover"
            fallbackLabel={selectedFileName || 'Supplier Bill Image'}
            type="bill"
            mimeType={previewMimeType}
          />
        </div>
      </section>
    </>
  );
}
