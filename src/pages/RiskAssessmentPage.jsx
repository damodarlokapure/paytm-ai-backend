import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  HelpCircle,
  Package,
  Refrigerator,
  Sparkles,
  Store,
} from 'lucide-react';
import AppHeader from '../components/AppHeader.jsx';
import RiskCard from '../components/RiskCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import { ErrorStateCard, LoadingStateCard } from '../components/DataStateBanner.jsx';
import { useBizKavachStore } from '../hooks/useBizKavachStore.jsx';
import { formatINR } from '../services/bizKavachService.js';

export default function RiskAssessmentPage() {
  const navigate = useNavigate();
  const { state, riskAssessment, isLoading, error, retryLoad } = useBizKavachStore();
  const { merchantProfile } = state;

  const moduleCards = [
    {
      id: 'stock',
      name: 'Stock',
      subtitle: 'Goods & grocery inventory',
      badge: 'Recommended',
      tone: 'primary',
      recommendedBorder: true,
      icon: Package,
    },
    {
      id: 'shop',
      name: 'Shop',
      subtitle: 'Shelves, fixtures & fittings',
      badge: 'Recommended',
      tone: 'primary',
      recommendedBorder: true,
      icon: Store,
    },
    {
      id: 'devices',
      name: 'Devices',
      subtitle: 'Freezers & billing POS',
      badge: 'Recommended',
      tone: 'primary',
      recommendedBorder: true,
      icon: Refrigerator,
    },
    {
      id: 'staff',
      name: 'Staff',
      subtitle: 'Helper & staff cover',
      badge: 'Optional',
      tone: 'neutral',
      recommendedBorder: false,
      icon: BadgeCheck,
    },
  ];

  return (
    <>
      <AppHeader
        kicker="BizKavach · Step 2 of 3"
        title="Your business risk assessment"
        backTo="/merchant/onboarding"
        backLabel="Back to business profile"
      />

      <main className="flex-1 p-lg flex flex-col gap-lg pb-24">
        {isLoading && <LoadingStateCard message="Loading risk assessment..." />}
        {!isLoading && error && <ErrorStateCard message={error} onRetry={retryLoad} />}
        <p className="font-body text-body-md text-on-surface-secondary">
          Recommendations based on your confirmed business details.
        </p>

        {/* Business Context Card */}
        <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md">
          <div className="flex items-start justify-between gap-md">
            <div>
              <h2 className="font-title text-title-md text-secondary">
                {merchantProfile.businessName}
              </h2>
              <p className="font-body text-body-sm text-on-surface-muted">
                {merchantProfile.category} · {merchantProfile.location}
              </p>
            </div>
            <StatusBadge label="Confirmed" tone="success" showCheck />
          </div>

          <div className="grid grid-cols-3 gap-sm pt-md border-t border-outline">
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">Stock</p>
              <p className="font-title text-title-sm text-on-surface tabular-nums">
                {formatINR(merchantProfile.estimatedStock)}
              </p>
            </div>
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">
                Employees
              </p>
              <p className="font-title text-title-sm text-on-surface tabular-nums">
                {merchantProfile.employees}
              </p>
            </div>
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">
                Equipment
              </p>
              <p className="font-title text-title-sm text-on-surface">
                {merchantProfile.equipment || 'Not specified'}
              </p>
            </div>
          </div>
        </section>

        {/* AI Assessment Summary */}
        <section className="bg-primary-container rounded-lg border border-primary/40 p-lg flex items-start gap-md">
          <div className="w-9 h-9 rounded-full bg-surface text-secondary flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-xs">
            <p className="font-body text-body-md text-on-primary-container text-pretty">
              {riskAssessment.summary}
            </p>
            <p className="font-label text-label-sm text-secondary">
              AI-assisted assessment based on your confirmed business details.
            </p>
          </div>
        </section>

        {/* Three Detailed Risk & Recommendation Cards */}
        <section
          className="flex flex-col gap-md"
          aria-label="Risk and recommendation details"
        >
          {riskAssessment.risks.map((risk) => (
            <RiskCard key={risk.id} risk={risk} />
          ))}
        </section>

        {/* Explainability Section */}
        <section className="bg-surface rounded-lg border border-outline p-lg flex items-start gap-md">
          <HelpCircle
            className="w-5 h-5 text-secondary shrink-0 mt-xs"
            aria-hidden="true"
          />
          <div className="flex flex-col gap-xs">
            <h3 className="font-title text-title-sm text-secondary">
              Why are we recommending this?
            </h3>
            <p className="font-body text-body-sm text-on-surface-secondary text-pretty">
              {riskAssessment.explanation}
            </p>
          </div>
        </section>

        {/* Recommended Coverage Modules */}
        <section className="flex flex-col gap-sm">
          <h2 className="font-title text-title-md text-secondary">
            Recommended coverage modules
          </h2>
          <div className="grid grid-cols-2 gap-md">
            {moduleCards.map((mod) => {
              const Icon = mod.icon;
              return (
                <div
                  key={mod.id}
                  className={`bg-surface rounded-lg border p-md flex flex-col justify-between gap-sm ${
                    mod.recommendedBorder ? 'border-primary' : 'border-outline'
                  }`}
                >
                  <div className="flex items-center justify-between gap-xs">
                    <Icon className="w-[22px] h-[22px] text-secondary shrink-0" aria-hidden="true" />
                    <StatusBadge label={mod.badge} tone={mod.tone} />
                  </div>
                  <div>
                    <h3 className="font-title text-title-sm text-secondary">
                      {mod.name}
                    </h3>
                    <p className="font-body text-body-sm text-on-surface-muted">
                      {mod.subtitle}
                    </p>
                  </div>
                  <Link
                    to="/merchant/coverage"
                    className="font-label text-label-sm text-secondary underline"
                  >
                    Learn more
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <div className="bg-surface border-t border-outline p-lg sticky bottom-0 z-20">
        <PrimaryButton onClick={() => navigate('/merchant/coverage')}>
          <span>Customize my protection</span>
        </PrimaryButton>
      </div>
    </>
  );
}
