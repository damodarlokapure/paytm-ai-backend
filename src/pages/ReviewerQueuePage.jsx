import React, { useEffect, useMemo, useState } from 'react';
import { Bell, Search } from 'lucide-react';
import ReviewerSidebar from '../components/ReviewerSidebar.jsx';
import ClaimsTable from '../components/ClaimsTable.jsx';
import { ErrorStateCard, LoadingStateCard } from '../components/DataStateBanner.jsx';
import { useBizKavachStore } from '../hooks/useBizKavachStore.jsx';

export default function ReviewerQueuePage() {
  const { state, fetchReviewerQueue } = useBizKavachStore();
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoadingQueue, setIsLoadingQueue] = useState(true);
  const [queueError, setQueueError] = useState('');

  const loadQueue = async () => {
    setIsLoadingQueue(true);
    setQueueError('');
    try {
      await fetchReviewerQueue();
    } catch (err) {
      setQueueError(err?.message || 'Unable to load reviewer queue.');
    } finally {
      setIsLoadingQueue(false);
    }
  };

  useEffect(() => {
    loadQueue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const queueClaims = state.reviewerQueue.claims;
  const queueCounts = state.reviewerQueue.queueCounts || {};

  const counts = useMemo(() => {
    const all = Object.values(queueCounts).reduce((sum, n) => sum + Number(n || 0), 0) || queueClaims.length;
    const newCount = Number(queueCounts['New'] || 0);
    const underReview = Number(queueCounts['Under Review'] || 0);
    const needsInfo = Number(queueCounts['Needs information'] || 0);
    return { all, newCount, underReview, needsInfo };
  }, [queueCounts, queueClaims.length]);

  const filteredClaims = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return queueClaims.filter((claim) => {
      const matchesFilter =
        activeFilter === 'all' ||
        activeFilter === 'overview' ||
        claim.status === activeFilter;
      if (!matchesFilter) return false;
      if (!q) return true;
      return (
        claim.id.toLowerCase().includes(q) ||
        claim.merchantName.toLowerCase().includes(q) ||
        claim.incidentType.toLowerCase().includes(q) ||
        claim.businessCategory.toLowerCase().includes(q)
      );
    });
  }, [queueClaims, activeFilter, searchQuery]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <div className="hidden lg:block">
        <ReviewerSidebar
          activeFilter={activeFilter}
          onSelectFilter={(filterId) =>
            setActiveFilter(filterId === 'overview' ? 'all' : filterId)
          }
        />
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-surface border-b border-outline px-lg lg:px-2xl py-md flex flex-wrap items-center justify-between gap-lg">
          <div className="relative w-full sm:w-96">
            <Search
              className="w-5 h-5 text-on-surface-muted absolute left-md top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search claims by ID or merchant..."
              className="w-full min-h-[40px] pl-3xl pr-md rounded bg-surface-canvas border border-outline text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-md">
            <button
              type="button"
              onClick={() => setActiveFilter('Needs information')}
              aria-label="Filter claims needing information"
              className="w-10 h-10 rounded-full bg-surface-canvas text-secondary flex items-center justify-center relative hover:bg-surface-subtle transition-colors"
            >
              <Bell className="w-5 h-5" aria-hidden="true" />
              {counts.needsInfo > 0 && (
                <span className="w-2 h-2 rounded-full bg-primary absolute top-2.5 right-2.5" />
              )}
            </button>
            <div className="flex items-center gap-sm pl-md border-l border-outline">
              <div
                className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-label text-label-md"
                aria-hidden="true"
              >
                AS
              </div>
              <div>
                <p className="font-title text-title-sm text-secondary">
                  Ananya Sharma
                </p>
                <p className="font-label text-label-sm text-on-surface-muted">
                  Claims Reviewer
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-lg lg:p-2xl flex flex-col gap-xl">
          {isLoadingQueue && queueClaims.length === 0 && (
            <LoadingStateCard message="Loading reviewer claims queue..." />
          )}
          {queueError && <ErrorStateCard message={queueError} onRetry={loadQueue} />}
          <div>
            <h1 className="font-headline text-headline-md text-secondary">
              Claims Queue
            </h1>
            <p className="font-body text-body-md text-on-surface-secondary">
              Examine AI-organized merchant claim files and inspect original
              supporting evidence.
            </p>
          </div>

          {/* 4 Compact Summary Metric Cards */}
          <section
            className="grid grid-cols-2 lg:grid-cols-4 gap-lg"
            aria-label="Queue summary metrics"
          >
            <div className="bg-surface rounded-lg border border-outline p-lg">
              <p className="font-label text-label-sm text-on-surface-muted">
                Total claims
              </p>
              <p className="font-figure text-figure-md text-secondary tabular-nums mt-xs">
                {counts.all}
              </p>
            </div>
            <div className="bg-surface rounded-lg border border-outline p-lg">
              <p className="font-label text-label-sm text-on-surface-muted">
                New submissions
              </p>
              <p className="font-figure text-figure-md text-secondary tabular-nums mt-xs">
                {counts.newCount}
              </p>
            </div>
            <div className="bg-surface rounded-lg border border-outline p-lg">
              <p className="font-label text-label-sm text-on-surface-muted">
                Under review
              </p>
              <p className="font-figure text-figure-md text-secondary tabular-nums mt-xs">
                {counts.underReview}
              </p>
            </div>
            <div className="bg-surface rounded-lg border border-outline p-lg">
              <p className="font-label text-label-sm text-on-surface-muted">
                Awaiting merchant info
              </p>
              <p className="font-figure text-figure-md text-on-warning-container tabular-nums mt-xs">
                {counts.needsInfo}
              </p>
            </div>
          </section>

          <ClaimsTable
            claims={filteredClaims}
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            totalCounts={counts}
          />
        </main>
      </div>
    </div>
  );
}
