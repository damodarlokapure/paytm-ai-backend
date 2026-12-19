import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, LayoutGrid } from 'lucide-react';
import AppHeader from '../components/AppHeader.jsx';
import CoverageCard from '../components/CoverageCard.jsx';
import { ErrorStateCard, LoadingStateCard } from '../components/DataStateBanner.jsx';
import { useBizKavachStore } from '../hooks/useBizKavachStore.jsx';
import { formatINR } from '../services/bizKavachService.js';

export default function CustomizeCoveragePage() {
  const navigate = useNavigate();
  const {
    state,
    isLoading,
    error,
    retryLoad,
    isSavingCoverage,
    coverageSummary,
    toggleCoverageModule,
    saveCoverageSelection,
  } = useBizKavachStore();
  const [savedBannerVisible, setSavedBannerVisible] = useState(false);
  const [saveError, setSaveError] = useState('');

  const handleToggle = (moduleId) => {
    setSavedBannerVisible(false);
    setSaveError('');
    toggleCoverageModule(moduleId);
  };

  const handleSave = async () => {
    setSaveError('');
    try {
      await saveCoverageSelection();
      setSavedBannerVisible(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSaveError(err?.message || 'Unable to save protection preferences. Please try again.');
    }
  };

  return (
    <>
      <AppHeader
        kicker="BizKavach · Step 3 of 3"
        title="Customize your protection"
        backTo="/merchant/risk-assessment"
        backLabel="Back to risk assessment"
        rightSlot={
          <Link
            to="/merchant/dashboard"
            className="inline-flex items-center gap-xs px-md py-xs rounded bg-surface-subtle text-secondary font-label text-label-sm hover:bg-primary-container transition-colors whitespace-nowrap"
          >
            <LayoutGrid className="w-4 h-4" aria-hidden="true" />
            <span>Dashboard</span>
          </Link>
        }
      />

      <main className="flex-1 p-lg flex flex-col gap-md pb-44">
        {isLoading && <LoadingStateCard message="Loading coverage modules..." />}
        {!isLoading && error && <ErrorStateCard message={error} onRetry={retryLoad} />}
        {saveError && <ErrorStateCard message={saveError} />}

        <p className="font-body text-body-md text-on-surface-secondary">
          Choose the protection that matters to your business.
        </p>

        {savedBannerVisible && (
          <div className="bg-success-container border border-success rounded-lg p-md flex flex-col gap-sm">
            <div className="flex items-start gap-md">
              <CheckCircle2
                className="w-[22px] h-[22px] text-on-success-container shrink-0"
                aria-hidden="true"
              />
              <p className="font-title text-title-sm text-on-success-container">
                Your protection preferences have been saved.
              </p>
            </div>
            <Link
              to="/merchant/dashboard"
              className="w-full inline-flex items-center justify-center gap-sm min-h-[44px] px-lg rounded bg-secondary text-on-secondary font-label text-label-md hover:opacity-95 transition-opacity"
            >
              <span>Go to BizKavach Dashboard</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        )}

        <div className="flex flex-col gap-md">
          {!isLoading && !error && state.coverageModules.length === 0 ? (
            <div className="bg-surface rounded-lg border border-outline p-lg text-center font-body text-body-md text-on-surface-muted">
              No coverage modules available right now.
            </div>
          ) : (
            state.coverageModules.map((mod) => (
              <CoverageCard
                key={mod.id}
                module={mod}
                onToggle={handleToggle}
              />
            ))
          )}
        </div>
      </main>

      {/* Sticky Bottom Summary Card */}
      <div className="bg-surface border-t border-outline p-lg sticky bottom-0 z-20 flex flex-col gap-md">
        <div className="flex items-center justify-between gap-md">
          <div>
            <p className="font-label text-label-md text-on-surface-secondary">
              Selected modules:{' '}
              <strong className="text-secondary tabular-nums">
                {coverageSummary.selectedCount}
              </strong>
            </p>
            <p className="font-body text-body-sm text-on-surface-muted">
              Illustrative demo estimate — not an insurer-issued quotation.
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="font-label text-label-sm text-on-surface-muted">
              Est. annual
            </p>
            <p className="font-figure text-figure-md text-secondary tabular-nums">
              {formatINR(coverageSummary.totalAnnualPremium)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-sm">
          <button
            type="button"
            onClick={() => navigate('/merchant/risk-assessment')}
            className="inline-flex items-center justify-center min-h-[48px] px-sm rounded bg-surface text-secondary border border-outline-strong font-label text-label-sm text-center hover:bg-surface-subtle transition-colors"
          >
            Review recommendations
          </button>
          {savedBannerVisible ? (
            <button
              type="button"
              onClick={() => navigate('/merchant/dashboard')}
              className="inline-flex items-center justify-center gap-xs min-h-[48px] px-sm rounded bg-secondary text-on-secondary font-label text-label-md hover:opacity-95 transition-opacity"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSave}
              disabled={isLoading || isSavingCoverage}
              className="inline-flex items-center justify-center min-h-[48px] px-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-primary-container transition-colors disabled:opacity-60"
            >
              {isSavingCoverage ? 'Saving...' : 'Save my selection'}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
