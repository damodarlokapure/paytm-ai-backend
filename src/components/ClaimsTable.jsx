import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';

export default function ClaimsTable({
  claims,
  activeFilter,
  onFilterChange,
  totalCounts,
}) {
  const filterButtons = [
    { id: 'all', label: `All (${totalCounts.all})` },
    { id: 'Under Review', label: 'Under Review' },
    { id: 'Needs information', label: 'Needs information' },
    { id: 'New', label: 'New' },
    { id: 'Referred to insurer', label: 'Referred to insurer' },
    { id: 'Reviewer review complete', label: 'Review complete' },
  ];

  return (
    <section className="bg-surface rounded-lg border border-outline shadow-sm overflow-hidden flex flex-col">
      <div className="p-lg border-b border-outline flex flex-wrap items-center justify-between gap-md">
        <div className="flex items-center gap-sm flex-wrap">
          {filterButtons.map((btn) => {
            const active = activeFilter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => onFilterChange(btn.id)}
                className={`px-md py-xs rounded-full font-label text-label-md transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-primary-container text-on-primary-container'
                    : 'bg-surface-subtle text-on-surface-secondary hover:text-secondary'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-sm">
          <span className="font-label text-label-sm text-on-surface-muted">
            Date: Dec 2026
          </span>
          <span className="font-label text-label-sm text-on-surface-muted">
            · Sort: Newest first
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-subtle border-b border-outline">
            <tr>
              <th scope="col" className="px-lg py-md font-label text-label-md text-secondary">
                Claim ID
              </th>
              <th scope="col" className="px-lg py-md font-label text-label-md text-secondary">
                Merchant
              </th>
              <th scope="col" className="px-lg py-md font-label text-label-md text-secondary">
                Business category
              </th>
              <th scope="col" className="px-lg py-md font-label text-label-md text-secondary">
                Incident type
              </th>
              <th scope="col" className="px-lg py-md font-label text-label-md text-secondary">
                Submitted date
              </th>
              <th scope="col" className="px-lg py-md font-label text-label-md text-secondary">
                Evidence status
              </th>
              <th scope="col" className="px-lg py-md font-label text-label-md text-secondary">
                Current status
              </th>
              <th scope="col" className="px-lg py-md font-label text-label-md text-secondary text-right">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline">
            {claims.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-lg py-2xl text-center text-body-md text-on-surface-muted">
                  No claims match the selected filter or search query.
                </td>
              </tr>
            ) : (
              claims.map((claim, idx) => {
                const isPrimaryHighlight = idx === 0 && claim.id === 'CLM-1001';
                const isMissing = (claim.evidenceStatus || '').toLowerCase().includes('missing');
                return (
                  <tr
                    key={claim.id}
                    className={`${
                      isPrimaryHighlight
                        ? 'bg-primary-container/20 hover:bg-primary-container/40'
                        : 'hover:bg-surface-canvas'
                    } transition-colors`}
                  >
                    <td className="px-lg py-md font-label text-label-md text-secondary tabular-nums whitespace-nowrap">
                      {claim.id}
                    </td>
                    <td className="px-lg py-md font-title text-title-sm text-on-surface whitespace-nowrap">
                      {claim.merchantName}
                    </td>
                    <td className="px-lg py-md font-body text-body-md text-on-surface-secondary whitespace-nowrap">
                      {claim.businessCategory}
                    </td>
                    <td className="px-lg py-md font-body text-body-md text-on-surface-secondary whitespace-nowrap">
                      {claim.incidentType}
                    </td>
                    <td className="px-lg py-md font-body text-body-md text-on-surface-secondary tabular-nums whitespace-nowrap">
                      {claim.submittedDate}
                    </td>
                    <td
                      className={`px-lg py-md font-body text-body-sm whitespace-nowrap ${
                        isMissing ? 'text-on-warning-container' : 'text-on-success-container'
                      }`}
                    >
                      {claim.evidenceStatus}
                    </td>
                    <td className="px-lg py-md whitespace-nowrap">
                      <StatusBadge label={claim.status} />
                    </td>
                    <td className="px-lg py-md text-right whitespace-nowrap">
                      <Link
                        to={`/reviewer/claims/${claim.id}`}
                        className={`inline-flex items-center px-md py-xs rounded font-label text-label-sm whitespace-nowrap transition-colors ${
                          isPrimaryHighlight
                            ? 'bg-primary text-on-primary hover:bg-primary-container'
                            : 'bg-surface border border-outline-strong text-secondary hover:bg-surface-subtle'
                        }`}
                      >
                        View claim
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
