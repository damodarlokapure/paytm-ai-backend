import React from 'react';
import WorkspaceBar from '../components/WorkspaceBar.jsx';

export default function MerchantLayout({ children }) {
  return (
    <div className="min-h-screen bg-surface-subtle/60 flex flex-col">
      <WorkspaceBar activeMode="merchant" />
      <div className="flex-1 flex justify-center">
        <div className="w-full max-w-[412px] bg-surface-canvas flex flex-col min-h-[calc(100vh-41px)] sm:border-x sm:border-outline sm:shadow-sm">
          {children}
        </div>
      </div>
    </div>
  );
}
