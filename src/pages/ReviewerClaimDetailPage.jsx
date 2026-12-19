import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Sparkles } from 'lucide-react';
import StatusBadge from '../components/StatusBadge.jsx';
import EvidenceViewer from '../components/EvidenceViewer.jsx';
import ReviewerActionPanel from '../components/ReviewerActionPanel.jsx';
import { ErrorStateCard, LoadingStateCard } from '../components/DataStateBanner.jsx';
import { useBizKavachStore } from '../hooks/useBizKavachStore.jsx';
import { formatINR } from '../services/bizKavachService.js';

export default function ReviewerClaimDetailPage() {
  const { id } = useParams();
  const {
    state,
    getClaimById,
    fetchReviewerClaimById,
    markClaimUnderReview,
    addReviewerNote,
    sendReviewerInfoRequest,
    recordReviewOutcome,
    isReviewerActing,
  } = useBizKavachStore();

  const targetClaimId = id || state.claims[0]?.id || 'CLM-1001';
  const claim = getClaimById(targetClaimId);

  const [isLoadingClaim, setIsLoadingClaim] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [activeFileId, setActiveFileId] = useState(undefined);
  const [inputValue, setInputValue] = useState('');
  const [outcomeType, setOutcomeType] = useState('FORWARDED_TO_INSURER');
  const [feedbackMessage, setFeedbackMessage] = useState('');

  const loadReviewerClaim = async () => {
    setIsLoadingClaim(true);
    setLoadError('');
    try {
      const loaded = await fetchReviewerClaimById(targetClaimId);
      setActiveFileId(
        loaded.evidenceFiles.find((f) => f.externalId === 'photo2')?.id ||
          loaded.evidenceFiles[0]?.id
      );
      setInputValue(
        loaded.requestedInfoPrompt ||
          'Please upload the purchase bill for the remaining damaged items, if available.'
      );
    } catch (err) {
      setLoadError(err?.message || 'Unable to load reviewer claim details.');
    } finally {
      setIsLoadingClaim(false);
    }
  };

  useEffect(() => {
    setFeedbackMessage('');
    setActionError('');
    loadReviewerClaim();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetClaimId]);

  if (isLoadingClaim && !claim) {
    return (
      <div className="min-h-screen p-lg lg:p-2xl">
        <LoadingStateCard message="Loading reviewer claim file..." />
      </div>
    );
  }

  if (loadError && !claim) {
    return (
      <div className="min-h-screen p-lg lg:p-2xl flex flex-col gap-md">
        <Link
          to="/reviewer"
          className="inline-flex items-center gap-xs px-md py-xs rounded bg-surface-subtle text-secondary font-label text-label-md self-start"
        >
          <ArrowLeft className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>Back to queue</span>
        </Link>
        <ErrorStateCard message={loadError} onRetry={loadReviewerClaim} />
      </div>
    );
  }

  if (!claim) {
    return (
      <div className="min-h-screen p-lg lg:p-2xl">
        <ErrorStateCard message="Claim was not found." />
      </div>
    );
  }

  const handleJump = (targetId) => {
    const matched = claim.evidenceFiles.find(
      (f) => f.id === targetId || f.id.includes(targetId)
    );
    if (matched) {
      setActiveFileId(matched.id);
    }
  };

  const handleMarkUnderReview = async () => {
    setActionError('');
    setFeedbackMessage('');
    try {
      await markClaimUnderReview(claim.id);
      setFeedbackMessage(`${claim.id} marked as Under Review.`);
    } catch (err) {
      setActionError(err?.message || 'Unable to mark claim under review.');
    }
  };

  const handleAddNote = async () => {
    if (!inputValue.trim()) {
      setActionError('Enter a note in the input box before adding a reviewer note.');
      return;
    }
    setActionError('');
    setFeedbackMessage('');
    try {
      await addReviewerNote(claim.id, inputValue);
      setFeedbackMessage('Reviewer note recorded on claim file.');
    } catch (err) {
      setActionError(err?.message || 'Unable to save reviewer note.');
    }
  };

  const handleRecordOutcome = async () => {
    setActionError('');
    setFeedbackMessage('');
    try {
      await recordReviewOutcome(
        claim.id,
        inputValue.trim() ||
          'Evidence reviewed and packaged for licensed insurer decision.',
        outcomeType
      );
      setFeedbackMessage(
        `Review outcome (${outcomeType}) recorded for ${claim.id}. Merchant status & timeline updated.`
      );
    } catch (err) {
      setActionError(err?.message || 'Unable to record review outcome.');
    }
  };

  const handleSendRequest = async () => {
    if (!inputValue.trim()) {
      setActionError('Enter an information request message to send to the merchant.');
      return;
    }
    setActionError('');
    setFeedbackMessage('');
    try {
      await sendReviewerInfoRequest(claim.id, inputValue);
      setFeedbackMessage(
        `Request sent to ${claim.merchantName}. Status updated to Needs information.`
      );
    } catch (err) {
      setActionError(err?.message || 'Unable to send information request.');
    }
  };

  const photos = claim.evidenceFiles.filter((f) => f.type === 'photo');
  const billsAndDocs = claim.evidenceFiles.filter((f) => f.type !== 'photo');
  const analysis = claim.aiAnalysis;
  const analysisBadgeText = analysis
    ? analysis.modelName
      ? `AI observations (${analysis.modelName}) — verification required`
      : 'Simulated demo analysis — reviewer verification required'
    : 'Manual review mode — live Gemini AI analysis not yet performed';

  const photoObs = analysis?.photoObserved || {
    text: photos.length > 0
      ? `${photos.length} original damage photograph(s) uploaded. Inspect files in the centre viewer.`
      : 'No damage photographs uploaded.',
    sourceLabel: photos[0]?.label || '',
    jumpId: photos[0]?.id,
  };
  const merchantRep = analysis?.merchantReported || {
    text: claim.originalDescription || 'No merchant statement recorded.',
  };
  const docSupp = analysis?.documentSupported || {
    text: billsAndDocs.length > 0
      ? `${billsAndDocs.length} supporting bill/document(s) attached to this claim.`
      : 'No supporting purchase bills or documents attached yet.',
    sourceLabel: billsAndDocs[0]?.label || 'None attached',
    jumpId: billsAndDocs[0]?.id,
  };
  const unverified = analysis?.unverified || {
    text: 'Loss quantities and valuation require human reviewer verification against original records.',
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Header */}
      <header className="bg-surface border-b border-outline px-lg lg:px-2xl py-md flex flex-wrap items-center justify-between gap-lg sticky top-0 z-20">
        <div className="flex items-center gap-lg flex-wrap">
          <Link
            to="/reviewer"
            className="inline-flex items-center gap-xs px-md py-xs rounded bg-surface-subtle text-secondary font-label text-label-md hover:bg-primary-container transition-colors"
          >
            <ArrowLeft className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Back to queue</span>
          </Link>
          <div className="hidden sm:block h-6 w-px bg-outline" />
          <div className="flex items-center gap-md flex-wrap">
            <h1 className="font-headline text-title-lg text-secondary tabular-nums">
              {claim.id}
            </h1>
            <span className="font-title text-title-md text-on-surface">
              {claim.merchantName}
            </span>
            <span className="font-body text-body-md text-on-surface-muted">
              · {claim.incidentType}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-md">
          <StatusBadge label={claim.status} />
        </div>
      </header>

      {loadError && (
        <div className="px-lg lg:px-2xl pt-md">
          <ErrorStateCard message={loadError} onRetry={loadReviewerClaim} />
        </div>
      )}

      {/* Three-Column Workspace */}
      <main className="flex-1 p-lg lg:p-2xl grid grid-cols-12 gap-xl items-start">
        {/* LEFT COLUMN: Merchant & Incident Details (3 cols) */}
        <section className="col-span-12 lg:col-span-3 bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md">
          <h2 className="font-title text-title-md text-secondary border-b border-outline pb-sm">
            Merchant &amp; incident details
          </h2>

          <div className="grid grid-cols-2 gap-sm">
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">
                Merchant
              </p>
              <p className="font-title text-title-sm text-on-surface">
                {claim.merchantName}
              </p>
            </div>
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">
                Category
              </p>
              <p className="font-body text-body-md text-on-surface">
                {claim.businessCategory}
              </p>
            </div>
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">
                Location
              </p>
              <p className="font-body text-body-md text-on-surface">
                {claim.location}
              </p>
            </div>
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">
                Stock value
              </p>
              <p className="font-title text-title-sm text-secondary tabular-nums">
                {formatINR(claim.stockValue)}
              </p>
            </div>
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">
                Employees
              </p>
              <p className="font-body text-body-md text-on-surface tabular-nums">
                {claim.employeesLabel}
              </p>
            </div>
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">
                Submitted date
              </p>
              <p className="font-body text-body-md text-on-surface tabular-nums">
                {claim.submittedDate}
              </p>
            </div>
          </div>

          <div className="pt-sm border-t border-outline">
            <p className="font-label text-label-sm text-on-surface-muted">
              Equipment
            </p>
            <p className="font-body text-body-md text-on-surface">
              {claim.equipment || 'Not specified'}
            </p>
          </div>

          <div className="pt-sm border-t border-outline">
            <p className="font-label text-label-sm text-on-surface-muted">
              Selected protection modules
            </p>
            <div className="flex flex-wrap gap-xs mt-xs">
              {claim.selectedModules.length === 0 ? (
                <span className="font-body text-body-sm text-on-surface-muted">
                  None recorded
                </span>
              ) : (
                claim.selectedModules.map((mod) => (
                  <span
                    key={mod}
                    className="px-sm py-xs rounded-full bg-surface-subtle text-secondary font-label text-label-sm"
                  >
                    {mod}
                  </span>
                ))
              )}
            </div>
          </div>

          <div className="pt-sm border-t border-outline">
            <p className="font-label text-label-sm text-on-surface-muted">
              Merchant&apos;s original description
            </p>
            <p className="font-body text-body-sm text-on-surface-secondary bg-surface-canvas p-sm rounded border border-outline mt-xs">
              &quot;{claim.originalDescription}&quot;
            </p>
          </div>

          <div className="pt-sm border-t border-outline">
            <p className="font-label text-label-sm text-on-surface-muted mb-xs">
              Claim timeline
            </p>
            <ul className="flex flex-col gap-xs text-body-sm text-on-surface-secondary">
              {claim.timeline
                .filter((s) => s.state !== 'pending')
                .map((s) => (
                  <li key={s.key}>
                    {s.date} — {s.label}
                  </li>
                ))}
            </ul>
          </div>

          {claim.reviewerNotes && claim.reviewerNotes.length > 0 && (
            <div className="pt-sm border-t border-outline">
              <p className="font-label text-label-sm text-on-surface-muted mb-xs">
                Reviewer notes ({claim.reviewerNotes.length})
              </p>
              <ul className="flex flex-col gap-xs">
                {claim.reviewerNotes.map((n) => (
                  <li
                    key={n.id}
                    className="bg-surface-canvas border border-outline rounded p-sm text-body-sm text-on-surface-secondary"
                  >
                    <p className="font-label text-label-sm text-secondary">
                      {n.actor} · {n.date}
                    </p>
                    <p className="mt-xs">{n.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {claim.outcomeRecord && (
            <div className="pt-sm border-t border-outline">
              <p className="font-label text-label-sm text-on-success-container mb-xs">
                Review outcome ({claim.outcomeRecord.outcomeType})
              </p>
              <p className="text-body-sm text-on-surface-secondary">
                {claim.outcomeRecord.summary}
              </p>
            </div>
          )}
        </section>

        {/* CENTRE COLUMN: Original Evidence Viewer (5 cols) */}
        <EvidenceViewer
          evidenceFiles={claim.evidenceFiles}
          activeFileId={activeFileId}
          onSelectFile={setActiveFileId}
        />

        {/* RIGHT COLUMN: AI Claim Analysis (4 cols) */}
        <section className="col-span-12 lg:col-span-4 bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md">
          <div className="flex items-center justify-between border-b border-outline pb-sm">
            <h2 className="font-title text-title-md text-secondary">
              AI-assisted claim analysis
            </h2>
            <Sparkles className="w-5 h-5 text-secondary" aria-hidden="true" />
          </div>

          {/* Mandatory Warning */}
          <div className="bg-warning-container rounded border border-warning p-sm flex items-center gap-sm">
            <AlertTriangle
              className="w-[18px] h-[18px] text-on-warning-container shrink-0"
              aria-hidden="true"
            />
            <p className="font-label text-label-sm text-on-warning-container">
              {analysisBadgeText}
            </p>
          </div>

          {/* Four Evidence Categories */}
          <div className="flex flex-col gap-sm">
            <div className="p-md rounded border border-outline bg-surface-canvas flex flex-col gap-xs">
              <div className="flex items-center justify-between gap-sm">
                <StatusBadge label="Photo-observed" tone="primary" />
                {photoObs.jumpId && (
                  <button
                    type="button"
                    onClick={() => handleJump(photoObs.jumpId)}
                    className="font-label text-label-sm text-secondary underline"
                  >
                    {photoObs.sourceLabel}
                  </button>
                )}
              </div>
              <p className="font-body text-body-sm text-on-surface">
                {photoObs.text}
              </p>
            </div>

            <div className="p-md rounded border border-outline bg-surface-canvas flex flex-col gap-xs">
              <div className="flex items-center justify-between gap-sm">
                <StatusBadge label="Merchant-reported" tone="secondary" />
                <span className="font-label text-label-sm text-on-surface-muted">
                  Merchant statement
                </span>
              </div>
              <p className="font-body text-body-sm text-on-surface">
                {merchantRep.text}
              </p>
            </div>

            <div className="p-md rounded border border-outline bg-surface-canvas flex flex-col gap-xs">
              <div className="flex items-center justify-between gap-sm">
                <StatusBadge label="Document-supported" tone="success" />
                {docSupp.jumpId ? (
                  <button
                    type="button"
                    onClick={() => handleJump(docSupp.jumpId)}
                    className="font-label text-label-sm text-secondary underline"
                  >
                    {docSupp.sourceLabel}
                  </button>
                ) : (
                  <span className="font-label text-label-sm text-on-surface-muted">
                    {docSupp.sourceLabel}
                  </span>
                )}
              </div>
              <p className="font-body text-body-sm text-on-surface">
                {docSupp.text}
              </p>
            </div>

            <div className="p-md rounded border border-warning bg-warning-container/40 flex flex-col gap-xs">
              <div className="flex items-center justify-between">
                <StatusBadge
                  label="Unverified / needs clarification"
                  tone="warning"
                />
              </div>
              <p className="font-body text-body-sm text-on-surface">
                {unverified.text}
              </p>
            </div>
          </div>

          {/* Suggested Follow-Up */}
          {analysis?.suggestedFollowUp && (
            <div className="pt-sm border-t border-outline">
              <p className="font-label text-label-sm text-secondary">
                Suggested follow-up
              </p>
              <p className="font-body text-body-sm text-on-surface-secondary mt-xs">
                {analysis.suggestedFollowUp}
              </p>
            </div>
          )}
        </section>
      </main>

      <ReviewerActionPanel
        inputValue={inputValue}
        onInputChange={setInputValue}
        outcomeType={outcomeType}
        onOutcomeTypeChange={setOutcomeType}
        onMarkUnderReview={handleMarkUnderReview}
        onAddNote={handleAddNote}
        onRecordOutcome={handleRecordOutcome}
        onSendRequest={handleSendRequest}
        feedbackMessage={feedbackMessage}
        errorMessage={actionError}
        isActing={isReviewerActing}
        canMarkUnderReview={claim.status === 'New' && Boolean(claim.submittedAt)}
        canRequestInfo={['New', 'Under Review'].includes(claim.status) && Boolean(claim.submittedAt)}
        canRecordOutcome={claim.status === 'Under Review' && !claim.outcomeRecord && Boolean(claim.submittedAt)}
      />
    </div>
  );
}
