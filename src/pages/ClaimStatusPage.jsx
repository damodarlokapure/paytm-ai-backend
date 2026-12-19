import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, Info, Upload } from 'lucide-react';
import AppHeader from '../components/AppHeader.jsx';
import ClaimTimeline from '../components/ClaimTimeline.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import { ErrorStateCard, LoadingStateCard } from '../components/DataStateBanner.jsx';
import { useBizKavachStore } from '../hooks/useBizKavachStore.jsx';

const ALLOWED_DOC_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);
const MAX_FILE_BYTES = 10 * 1024 * 1024;

export default function ClaimStatusPage() {
  const { id } = useParams();
  const { state, getClaimById, fetchClaimStatus, submitRequestedDocument } =
    useBizKavachStore();
  const targetClaimId = id || state.claims[0]?.id || 'CLM-1001';
  const claim = getClaimById(targetClaimId);

  const [isLoadingStatus, setIsLoadingStatus] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const [docUploadedBanner, setDocUploadedBanner] = useState(false);
  const fileInputRef = useRef(null);

  const loadStatus = async () => {
    setIsLoadingStatus(true);
    setLoadError('');
    try {
      await fetchClaimStatus(targetClaimId);
    } catch (err) {
      setLoadError(err?.message || 'Unable to load claim status.');
    } finally {
      setIsLoadingStatus(false);
    }
  };

  useEffect(() => {
    loadStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetClaimId]);

  if (isLoadingStatus && !claim) {
    return (
      <>
        <AppHeader
          title="Your claim"
          subtitle="Loading claim status..."
          backTo="/merchant/dashboard"
          backLabel="Back to BizKavach Dashboard"
        />
        <main className="flex-1 p-lg">
          <LoadingStateCard message="Loading claim status..." />
        </main>
      </>
    );
  }

  if (loadError && !claim) {
    return (
      <>
        <AppHeader
          title="Your claim"
          subtitle="Could not load status"
          backTo="/merchant/dashboard"
          backLabel="Back to BizKavach Dashboard"
        />
        <main className="flex-1 p-lg">
          <ErrorStateCard message={loadError} onRetry={loadStatus} />
        </main>
      </>
    );
  }

  if (!claim) {
    return (
      <>
        <AppHeader
          title="Your claim"
          subtitle="Claim not found"
          backTo="/merchant/dashboard"
          backLabel="Back to BizKavach Dashboard"
        />
        <main className="flex-1 p-lg">
          <ErrorStateCard message="No claim record was found." />
        </main>
      </>
    );
  }

  const needsInfo = claim.status === 'Needs information';
  const isOutcomeRecorded =
    Boolean(claim.outcomeRecord) ||
    claim.status === 'Completed' ||
    claim.status === 'Referred to insurer' ||
    claim.status === 'Reviewer review complete';
  const infoAlreadySubmitted = claim.timeline.some(
    (step) => step.key === 'info_submitted' && step.state === 'completed'
  );

  const statusHeading = needsInfo
    ? 'Needs information'
    : isOutcomeRecorded
      ? claim.status === 'Referred to insurer'
        ? 'Referred to insurer'
        : 'Review outcome recorded'
      : claim.status === 'New'
        ? 'Claim submitted'
        : 'Under review';

  const statusBadgeLabel = needsInfo
    ? 'Action needed'
    : infoAlreadySubmitted && claim.status === 'Under Review'
      ? 'Updated'
      : claim.status;

  const statusBadgeTone = needsInfo
    ? 'warning'
    : isOutcomeRecorded
      ? 'success'
      : 'primary';

  const handleUploadRequested = async (e) => {
    const file = e?.target?.files?.[0];
    if (!file) return;
    e.target.value = '';

    setUploadError('');
    if (!ALLOWED_DOC_TYPES.has(file.type)) {
      setUploadError('Please select a JPEG, PNG, WebP image or PDF document.');
      return;
    }
    if (file.size <= 0) {
      setUploadError('Selected file cannot be empty.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setUploadError('Selected file exceeds the 10 MB size limit.');
      return;
    }

    setIsUploadingDoc(true);
    try {
      await submitRequestedDocument(claim.id, {
        file,
        type: 'ADDITIONAL_DOCUMENT',
        label: 'Requested doc',
        title: `Requested document — ${file.name}`,
        summary: `Uploaded requested document (${file.name}).`,
      });
      setDocUploadedBanner(true);
    } catch (err) {
      setUploadError(err?.message || 'Unable to upload requested document. Please try again.');
    } finally {
      setIsUploadingDoc(false);
    }
  };

  return (
    <>
      <AppHeader
        title="Your claim"
        subtitle={`Claim ID: ${claim.id} · ${claim.incidentType}`}
        backTo="/merchant/dashboard"
        backLabel="Back to BizKavach Dashboard"
      />

      <main className="flex-1 p-lg flex flex-col gap-lg pb-24">
        {loadError && <ErrorStateCard message={loadError} onRetry={loadStatus} />}
        {uploadError && <ErrorStateCard message={uploadError} />}

        {/* Status Card */}
        <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-sm">
          <div className="flex items-start justify-between gap-md">
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">
                {claim.merchantName}
              </p>
              <h2 className="font-title text-title-lg text-secondary mt-xs">
                {statusHeading}
              </h2>
            </div>
            <StatusBadge label={statusBadgeLabel} tone={statusBadgeTone} />
          </div>

          <p className="font-body text-body-md text-on-surface-secondary">
            {needsInfo
              ? 'Your submitted information is available for review. A reviewer has requested additional documentation.'
              : claim.outcomeRecord
                ? claim.outcomeRecord.summary
                : 'Your submitted information is available for review by the BizKavach review desk.'}
          </p>

          {claim.outcomeRecord && (
            <div className="bg-success-container/50 rounded border border-success p-sm mt-xs">
              <p className="font-label text-label-sm text-on-success-container">
                Recorded by {claim.outcomeRecord.reviewer} · {claim.outcomeRecord.date}
              </p>
              <p className="font-body text-body-sm text-on-success-container mt-xs">
                Note: Final insurance approval or settlement decisions rest with the licensed insurer.
              </p>
            </div>
          )}
        </section>

        {/* Additional Information Request Card */}
        {(needsInfo || docUploadedBanner) && (
          <section className="bg-warning-container/60 rounded-lg border border-warning p-lg flex flex-col gap-md">
            <div className="flex items-start gap-sm">
              <Info
                className="w-[22px] h-[22px] text-on-warning-container shrink-0"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-title text-title-md text-on-warning-container">
                  {needsInfo ? 'More information needed' : 'Requested document submitted'}
                </h2>
                <p className="font-body text-body-md text-on-warning-container mt-xs">
                  {claim.activeRequestMessage ||
                    claim.requestedInfoPrompt ||
                    'Please upload the requested purchase bill or supporting document.'}
                </p>
              </div>
            </div>

            {needsInfo && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf"
                  onChange={handleUploadRequested}
                  className="hidden"
                />

                <PrimaryButton
                  disabled={isUploadingDoc}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-[18px] h-[18px]" aria-hidden="true" />
                  <span>
                    {isUploadingDoc ? 'Uploading document...' : 'Upload requested document (Image / PDF)'}
                  </span>
                </PrimaryButton>
              </>
            )}

            {(docUploadedBanner || infoAlreadySubmitted) && (
              <div className="bg-success-container border border-success rounded p-md flex items-center gap-sm">
                <CheckCircle2
                  className="w-[18px] h-[18px] text-on-success-container shrink-0"
                  aria-hidden="true"
                />
                <span className="font-label text-label-md text-on-success-container">
                  Requested document uploaded to {claim.id}. Reviewer notified.
                </span>
              </div>
            )}
          </section>
        )}

        {/* Vertical Timeline */}
        {claim.timeline.length > 0 ? (
          <ClaimTimeline steps={claim.timeline} />
        ) : (
          <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm">
            <p className="font-body text-body-sm text-on-surface-muted">
              No timeline events recorded yet. Submit your claim to begin review tracking.
            </p>
          </section>
        )}

        {/* Updates History */}
        <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md">
          <h2 className="font-title text-title-md text-secondary">
            Updates history
          </h2>
          {claim.updatesHistory.length === 0 ? (
            <p className="font-body text-body-sm text-on-surface-muted">
              No activity updates recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-outline">
              {claim.updatesHistory.map((item) => (
                <div key={item.id} className="py-sm flex flex-col gap-xs">
                  <div className="flex items-center justify-between gap-sm">
                    <span className="font-label text-label-sm text-secondary">
                      {item.actor}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
                      {item.date}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    {item.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
