import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, FilePlus2, Info, Pencil, Upload, X } from 'lucide-react';
import AppHeader from '../components/AppHeader.jsx';
import EvidenceCard from '../components/EvidenceCard.jsx';
import EvidenceImage from '../components/EvidenceImage.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import SecondaryButton from '../components/SecondaryButton.jsx';
import { ErrorStateCard, LoadingStateCard } from '../components/DataStateBanner.jsx';
import { useBizKavachStore } from '../hooks/useBizKavachStore.jsx';

export default function ClaimFilePage() {
  const { id } = useParams();
  const {
    state,
    getClaimById,
    fetchClaimById,
    saveClaimDraft,
    submitClaim,
    isSubmittingClaim,
  } = useBizKavachStore();

  const targetClaimId = id || state.claims[0]?.id || 'CLM-1001';
  const claim = getClaimById(targetClaimId);

  const [isLoadingClaim, setIsLoadingClaim] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [summaryInput, setSummaryInput] = useState('');
  const [summarySavedNote, setSummarySavedNote] = useState('');
  const [isSavingSummary, setIsSavingSummary] = useState(false);
  const [confirmedAccuracy, setConfirmedAccuracy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [modalEvidence, setModalEvidence] = useState(null);
  const summaryInputRef = useRef(null);

  const loadClaim = async () => {
    setIsLoadingClaim(true);
    setLoadError('');
    try {
      const loaded = await fetchClaimById(targetClaimId);
      setSummaryInput(loaded.aiSummary || loaded.originalDescription || '');
      setConfirmedAccuracy(Boolean(loaded.merchantConfirmedAccuracy));
      setSubmitted(Boolean(loaded.submittedAt || loaded.status !== 'New'));
    } catch (err) {
      setLoadError(err?.message || 'Unable to load claim details.');
    } finally {
      setIsLoadingClaim(false);
    }
  };

  useEffect(() => {
    loadClaim();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetClaimId]);

  useEffect(() => {
    if (!claim) return;
    setSummaryInput(claim.aiSummary || claim.originalDescription || '');
    setConfirmedAccuracy(Boolean(claim.merchantConfirmedAccuracy));
    setSubmitted(Boolean(claim.submittedAt || claim.status !== 'New'));
  }, [claim?.id, claim?.merchantConfirmedAccuracy, claim?.submittedAt, claim?.status]);

  if (isLoadingClaim && !claim) {
    return (
      <>
        <AppHeader
          title="Your claim file"
          subtitle="Loading claim details..."
          backTo="/merchant/claims/new"
          backLabel="Back to Report a Loss"
        />
        <main className="flex-1 p-lg">
          <LoadingStateCard message="Loading claim file..." />
        </main>
      </>
    );
  }

  if (loadError && !claim) {
    return (
      <>
        <AppHeader
          title="Your claim file"
          subtitle="Could not load claim"
          backTo="/merchant/claims/new"
          backLabel="Back to Report a Loss"
        />
        <main className="flex-1 p-lg">
          <ErrorStateCard message={loadError} onRetry={loadClaim} />
        </main>
      </>
    );
  }

  if (!claim) {
    return (
      <>
        <AppHeader
          title="Your claim file"
          subtitle="Claim not found"
          backTo="/merchant/dashboard"
          backLabel="Back to Dashboard"
        />
        <main className="flex-1 p-lg">
          <ErrorStateCard message="No claim record was found." />
        </main>
      </>
    );
  }

  const isEditableDraft = claim.status === 'New' && !claim.merchantConfirmedAccuracy && !submitted;
  const photos = claim.evidenceFiles.filter((f) => f.type === 'photo');
  const bills = claim.evidenceFiles.filter((f) => f.type === 'bill');
  const docs = claim.evidenceFiles.filter((f) => f.type === 'document');
  const primaryPhoto = photos[photos.length - 1] || claim.evidenceFiles[0];
  const primaryBill = bills[0] || docs[0];

  const analysis = claim.aiAnalysis;
  const analysisStatusLabel = analysis
    ? analysis.modelName
      ? `AI analysis · ${analysis.modelName}`
      : 'Simulated demo analysis (not live AI)'
    : 'Manual review mode — AI analysis unavailable / not yet performed';

  const photoObservedText =
    analysis?.photoObserved?.merchantText ||
    (photos.length > 0
      ? `${photos.length} original damage photograph(s) attached for human reviewer inspection.`
      : 'No damage photographs attached yet.');
  const photoSourceLabel =
    analysis?.photoObserved?.sourceLabel || primaryPhoto?.label || (photos.length > 0 ? 'Uploaded photo' : 'None');

  const merchantReportedText =
    analysis?.merchantReported?.merchantText ||
    claim.originalDescription ||
    'No incident statement recorded.';
  const merchantReportedSource =
    analysis?.merchantReported?.sourceLabel || 'Merchant statement';

  const documentSupportedText =
    analysis?.documentSupported?.merchantText ||
    (primaryBill
      ? `Supporting record attached: ${primaryBill.title}.`
      : state.bills.length > 0
        ? `${state.bills.length} purchase bill(s) recorded in inventory; none linked to this claim yet.`
        : 'No supporting purchase bills linked yet.');
  const documentSourceLabel =
    analysis?.documentSupported?.sourceLabel || primaryBill?.label || 'Inventory records';

  const unverifiedText =
    analysis?.unverified?.text ||
    'Claimed loss quantities and damage extent require human reviewer verification against original evidence.';
  const unverifiedHint =
    analysis?.unverified?.hint ||
    'Live Gemini AI analysis is not connected; your submitted files are preserved for manual review.';

  const handleSaveSummary = async () => {
    if (!isEditableDraft || !summaryInput.trim()) return;
    setActionError('');
    setSummarySavedNote('');
    setIsSavingSummary(true);
    try {
      await saveClaimDraft(claim.id, { aiSummary: summaryInput.trim() });
      setSummarySavedNote('Summary saved to draft.');
    } catch (err) {
      setActionError(err?.message || 'Unable to save summary.');
    } finally {
      setIsSavingSummary(false);
    }
  };

  const handleSubmit = async () => {
    if (!confirmedAccuracy || isSubmittingClaim || submitted) return;
    setActionError('');
    try {
      await submitClaim(claim.id, {
        aiSummary: isEditableDraft ? summaryInput : undefined,
      });
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setActionError(err?.message || 'Unable to submit claim. Please try again.');
    }
  };

  return (
    <>
      <AppHeader
        title="Your claim file"
        subtitle={`Claim ID: ${claim.id} · ${claim.incidentType}`}
        backTo="/merchant/claims/new"
        backLabel="Back to Report a Loss"
      />

      <main className="flex-1 p-lg flex flex-col gap-lg pb-36">
        {loadError && <ErrorStateCard message={loadError} onRetry={loadClaim} />}
        {actionError && <ErrorStateCard message={actionError} />}

        {/* Inline Submission Success State */}
        {submitted && (
          <section className="bg-success-container border border-success rounded-lg p-lg flex flex-col gap-sm">
            <div className="flex items-start gap-md">
              <CheckCircle2
                className="w-6 h-6 text-on-success-container shrink-0"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-xs">
                <h2 className="font-title text-title-md text-on-success-container">
                  Your claim file has been submitted.
                </h2>
                <p className="font-label text-label-md text-on-success-container tabular-nums">
                  Claim reference: {claim.id}
                </p>
                <p className="font-body text-body-sm text-on-success-container">
                  The review team can now examine your submitted information.
                </p>
              </div>
            </div>
            <Link
              to={`/merchant/claims/${claim.id}/status`}
              className="w-full inline-flex items-center justify-center min-h-[44px] px-lg rounded bg-secondary text-on-secondary font-label text-label-md mt-xs hover:opacity-95 transition-opacity"
            >
              Track claim status ({claim.id})
            </Link>
          </section>
        )}

        {/* Processing Summary & Business Context */}
        <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-sm">
          <div className="flex items-center justify-between gap-sm flex-wrap">
            <div>
              <h2 className="font-title text-title-sm text-secondary">
                {claim.merchantName || state.merchantProfile.businessName}
              </h2>
              <p className="font-body text-body-sm text-on-surface-muted">
                {claim.businessCategory} · {claim.location}
              </p>
            </div>
            <StatusBadge
              label={submitted ? claim.status : 'Draft for review'}
              tone={submitted ? 'success' : 'primary'}
            />
          </div>

          <div className="bg-surface-canvas rounded border border-outline p-sm flex items-center gap-xs">
            <Info className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
            <span className="font-label text-label-sm text-on-surface-secondary">
              {analysisStatusLabel}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-sm pt-xs">
            {[
              `Photos attached: ${photos.length}`,
              `Documents/bills: ${bills.length + docs.length}`,
              `Inventory bills: ${state.bills.length}`,
              `Status: ${claim.status}`,
            ].map((item) => (
              <div key={item} className="flex items-center gap-xs">
                <CheckCircle2
                  className="w-4 h-4 text-on-success-container shrink-0"
                  aria-hidden="true"
                />
                <span className="font-body text-body-sm text-on-surface-secondary">
                  {item}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Claim Summary (Editable by Merchant while Draft) */}
        <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-secondary">
              Incident summary
            </h2>
            {isEditableDraft && (
              <div className="flex items-center gap-md">
                <button
                  type="button"
                  onClick={() => summaryInputRef.current?.focus()}
                  className="inline-flex items-center gap-xs font-label text-label-md text-secondary hover:underline"
                >
                  <Pencil className="w-4 h-4" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveSummary}
                  disabled={isSavingSummary}
                  className="font-label text-label-md text-secondary underline disabled:opacity-50"
                >
                  {isSavingSummary ? 'Saving...' : 'Save draft'}
                </button>
              </div>
            )}
          </div>
          <textarea
            ref={summaryInputRef}
            rows={3}
            aria-label="Incident summary"
            readOnly={!isEditableDraft}
            value={summaryInput}
            onChange={(e) => {
              setSummarySavedNote('');
              setSummaryInput(e.target.value);
            }}
            className="w-full rounded bg-surface-canvas border border-outline p-md font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
          />
          {summarySavedNote && (
            <p className="font-label text-label-sm text-on-success-container">
              {summarySavedNote}
            </p>
          )}
        </section>

        {/* Evidence Classification (4 Separated Sections) */}
        <section
          className="flex flex-col gap-md"
          aria-label="Evidence classification"
        >
          <h2 className="font-title text-title-md text-secondary">
            Organized evidence &amp; sources
          </h2>

          <EvidenceCard
            categoryLabel="A. PHOTO-OBSERVED"
            categoryTone="primary"
            sourceLabel={photoSourceLabel}
            onOpenSource={
              primaryPhoto ? () => setModalEvidence(primaryPhoto) : undefined
            }
            description={photoObservedText}
            thumbnailFile={primaryPhoto}
          />

          <EvidenceCard
            categoryLabel="B. MERCHANT-REPORTED"
            categoryTone="secondary"
            sourceLabel={merchantReportedSource}
            description={merchantReportedText}
          />

          <EvidenceCard
            categoryLabel="C. DOCUMENT-SUPPORTED"
            categoryTone="success"
            sourceLabel={documentSourceLabel}
            onOpenSource={
              primaryBill ? () => setModalEvidence(primaryBill) : undefined
            }
            description={documentSupportedText}
            billFile={primaryBill}
          />

          <EvidenceCard
            categoryLabel="D. UNVERIFIED / NEEDS CLARIFICATION"
            categoryTone="warning"
            description={unverifiedText}
            hint={unverifiedHint}
            borderedWarning
          />
        </section>

        {/* All Uploaded Evidence Thumbnails */}
        {claim.evidenceFiles.length > 0 && (
          <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md">
            <h2 className="font-title text-title-sm text-secondary">
              Attached evidence files ({claim.evidenceFiles.length})
            </h2>
            <div className="grid grid-cols-2 gap-sm">
              {claim.evidenceFiles.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setModalEvidence(ev)}
                  className="rounded-lg border border-outline overflow-hidden bg-surface-canvas text-left hover:border-primary transition-colors"
                >
                  <EvidenceImage
                    src={ev.src}
                    alt={ev.title}
                    className="w-full h-24 object-cover"
                    fallbackLabel={ev.originalFileName || ev.label}
                    type={ev.type}
                    mimeType={ev.originalMimeType}
                  />
                  <p className="px-sm py-xs font-label text-label-sm text-secondary truncate">
                    {ev.label || ev.title}
                  </p>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Additional Information Section */}
        <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md">
          <div className="flex items-start gap-sm">
            <FilePlus2
              className="w-5 h-5 text-secondary shrink-0"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-title text-title-sm text-secondary">
                Add missing document (optional)
              </h2>
              <p className="font-body text-body-sm text-on-surface-secondary mt-xs">
                You can record another purchase bill to strengthen supporting documentation.
              </p>
            </div>
          </div>
          <Link to="/merchant/bills/new" className="block">
            <SecondaryButton>
              <Upload className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Add another purchase bill</span>
            </SecondaryButton>
          </Link>
        </section>

        {/* Merchant Confirmation Checkbox */}
        <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm">
          <label className="flex items-start gap-md cursor-pointer">
            <input
              type="checkbox"
              checked={confirmedAccuracy}
              disabled={submitted}
              onChange={(e) => setConfirmedAccuracy(e.target.checked)}
              className="mt-xs w-5 h-5 rounded text-secondary border-outline-strong focus:ring-primary accent-[#002970]"
            />
            <span className="font-body text-body-md text-on-surface text-pretty">
              I have reviewed the information and confirm that it is accurate to the
              best of my knowledge.
            </span>
          </label>
        </section>
      </main>

      {/* Sticky Bottom Submit CTA */}
      <div className="bg-surface border-t border-outline p-lg sticky bottom-0 z-20">
        <PrimaryButton
          onClick={handleSubmit}
          disabled={!confirmedAccuracy || isSubmittingClaim || submitted}
        >
          <span>
            {isSubmittingClaim
              ? 'Submitting claim...'
              : submitted
                ? 'Claim submitted'
                : 'Submit claim'}
          </span>
        </PrimaryButton>
      </div>

      {/* Evidence Preview Modal */}
      {modalEvidence && (
        <div
          className="fixed inset-0 z-30 bg-on-surface/50 flex items-end sm:items-center justify-center p-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="evidence-modal-title"
        >
          <div className="bg-surface rounded-xl border border-outline w-full max-w-[400px] p-lg flex flex-col gap-md shadow-lg">
            <div className="flex items-center justify-between gap-sm">
              <h3
                id="evidence-modal-title"
                className="font-title text-title-md text-secondary truncate"
              >
                {modalEvidence.title}
              </h3>
              <button
                type="button"
                onClick={() => setModalEvidence(null)}
                aria-label="Close preview"
                className="w-9 h-9 rounded-full bg-surface-subtle text-secondary flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <EvidenceImage
              src={modalEvidence.src}
              alt={modalEvidence.title}
              className="w-full h-56 object-cover rounded-lg border border-outline"
              fallbackLabel={modalEvidence.originalFileName || modalEvidence.title}
              type={modalEvidence.type}
              mimeType={modalEvidence.originalMimeType}
            />
          </div>
        </div>
      )}
    </>
  );
}
