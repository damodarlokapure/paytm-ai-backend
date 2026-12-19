import React from 'react';

export default function ReviewerActionPanel({
  inputValue,
  onInputChange,
  outcomeType = 'FORWARDED_TO_INSURER',
  onOutcomeTypeChange,
  onMarkUnderReview,
  onAddNote,
  onRecordOutcome,
  onSendRequest,
  feedbackMessage,
  errorMessage,
  isActing = false,
  canMarkUnderReview = true,
  canRequestInfo = true,
  canRecordOutcome = true,
}) {
  return (
    <footer className="bg-surface border-t border-outline px-lg lg:px-2xl py-lg sticky bottom-0 z-20">
      <div className="grid grid-cols-12 gap-lg items-end">
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-xs">
          <label
            htmlFor="request-info-input"
            className="font-label text-label-md text-secondary"
          >
            Request more information / Reviewer note / Outcome summary
          </label>
          <input
            id="request-info-input"
            type="text"
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            className="w-full min-h-[44px] px-md rounded bg-surface-canvas border border-outline-strong text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
          />
        </div>

        <div className="col-span-12 lg:col-span-7 flex flex-wrap items-center justify-end gap-sm">
          {onOutcomeTypeChange && (
            <select
              aria-label="Reviewer outcome type"
              value={outcomeType}
              onChange={(e) => onOutcomeTypeChange(e.target.value)}
              disabled={isActing || !canRecordOutcome}
              className="min-h-[44px] px-sm rounded bg-surface-canvas border border-outline-strong text-body-sm text-secondary focus:border-primary focus:outline-none disabled:opacity-50"
            >
              <option value="FORWARDED_TO_INSURER">Forward to insurer</option>
              <option value="REVIEWER_REVIEW_COMPLETE">Reviewer review complete</option>
            </select>
          )}
          <button
            type="button"
            disabled={isActing || !canMarkUnderReview}
            onClick={onMarkUnderReview}
            className="min-h-[44px] px-md rounded bg-surface border border-outline-strong text-secondary font-label text-label-md hover:bg-surface-subtle transition-colors whitespace-nowrap disabled:opacity-50"
          >
            Mark as under review
          </button>
          <button
            type="button"
            disabled={isActing}
            onClick={onAddNote}
            className="min-h-[44px] px-md rounded bg-surface border border-outline-strong text-secondary font-label text-label-md hover:bg-surface-subtle transition-colors whitespace-nowrap disabled:opacity-50"
          >
            Add reviewer note
          </button>
          <button
            type="button"
            disabled={isActing || !canRecordOutcome}
            onClick={onRecordOutcome}
            className="min-h-[44px] px-md rounded bg-secondary text-on-secondary font-label text-label-md hover:opacity-95 transition-opacity whitespace-nowrap disabled:opacity-50"
          >
            Record review outcome
          </button>
          <button
            type="button"
            disabled={isActing || !canRequestInfo}
            onClick={onSendRequest}
            className="min-h-[44px] px-lg rounded bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors whitespace-nowrap disabled:opacity-50"
          >
            Send request to merchant
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-sm mt-sm pt-sm border-t border-outline">
        <p className="font-body text-body-sm text-on-surface-muted">
          Human reviewer remains in control. Final insurance decisions belong to the
          licensed insurer under applicable policy terms.
        </p>
        {errorMessage && (
          <p className="font-label text-label-sm text-on-error-container">
            {errorMessage}
          </p>
        )}
        {!errorMessage && feedbackMessage && (
          <p className="font-label text-label-sm text-on-success-container">
            {feedbackMessage}
          </p>
        )}
      </div>
    </footer>
  );
}
