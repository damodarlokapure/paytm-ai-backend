import React from 'react';
import { ArrowRight, Shield } from 'lucide-react';
import PrimaryButton from './PrimaryButton.jsx';

export default function MerchantServiceCard({ onExplore }) {
  return (
    <article className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md">
      <header className="flex items-start gap-md">
        <div className="w-12 h-12 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
          <Shield className="w-[26px] h-[26px]" aria-hidden="true" />
        </div>
        <div className="flex-1">
          <h3 className="font-title text-title-lg text-secondary">BizKavach</h3>
          <p className="font-title text-title-sm text-on-surface mt-xs">
            Protect your shop and business.
          </p>
        </div>
      </header>
      <p className="font-body text-body-md text-on-surface-secondary text-pretty">
        Understand risks, explore protection and manage claims in one place.
      </p>
      <footer className="pt-xs">
        <PrimaryButton onClick={onExplore}>
          <span>Explore BizKavach</span>
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </PrimaryButton>
      </footer>
    </article>
  );
}
