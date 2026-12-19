import React from 'react';
import WorkspaceBar from '../components/WorkspaceBar.jsx';

export default function ReviewerLayout({ children }) {
  return (
    <div className="min-h-screen bg-surface-canvas flex flex-col">
      <WorkspaceBar activeMode="reviewer" />
      <div className="flex-1 flex flex-col">{children}</div>
    </div>
  );
}
