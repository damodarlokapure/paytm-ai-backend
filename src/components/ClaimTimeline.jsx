import React from 'react';
import { CheckCircle2, Circle, Clock } from 'lucide-react';

export default function ClaimTimeline({ steps }) {
  return (
    <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md">
      <h2 className="font-title text-title-md text-secondary">Claim timeline</h2>

      <ol className="flex flex-col gap-md">
        {steps.map((step) => {
          const isCompleted = step.state === 'completed';
          const isCurrent = step.state === 'current';

          return (
            <li key={step.key} className="flex items-start gap-md">
              {isCompleted ? (
                <CheckCircle2
                  className="w-[22px] h-[22px] text-on-success-container shrink-0"
                  aria-hidden="true"
                />
              ) : isCurrent ? (
                <Clock
                  className="w-[22px] h-[22px] text-on-warning-container shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <Circle
                  className="w-[22px] h-[22px] text-on-surface-secondary shrink-0"
                  aria-hidden="true"
                />
              )}

              <div className="flex-1 flex items-center justify-between gap-sm min-w-0">
                <span
                  className={
                    isCompleted
                      ? 'font-title text-title-sm text-on-surface'
                      : isCurrent
                        ? 'font-title text-title-sm text-on-warning-container'
                        : 'font-body text-body-md text-on-surface-secondary'
                  }
                >
                  {step.label}
                </span>
                <span
                  className={`font-body text-body-sm tabular-nums whitespace-nowrap shrink-0 ${
                    isCompleted || isCurrent
                      ? 'text-on-surface-muted'
                      : 'text-on-surface-secondary'
                  }`}
                >
                  {step.date}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
