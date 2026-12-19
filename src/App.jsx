import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { BizKavachProvider } from './hooks/useBizKavachStore.jsx';
import MerchantLayout from './layouts/MerchantLayout.jsx';
import ReviewerLayout from './layouts/ReviewerLayout.jsx';
import PaytmEntryPage from './pages/PaytmEntryPage.jsx';
import VoiceOnboardingPage from './pages/VoiceOnboardingPage.jsx';
import RiskAssessmentPage from './pages/RiskAssessmentPage.jsx';
import CustomizeCoveragePage from './pages/CustomizeCoveragePage.jsx';
import MerchantDashboardPage from './pages/MerchantDashboardPage.jsx';
import AddPurchaseBillPage from './pages/AddPurchaseBillPage.jsx';
import InventoryRecordsPage from './pages/InventoryRecordsPage.jsx';
import ReportLossPage from './pages/ReportLossPage.jsx';
import ClaimFilePage from './pages/ClaimFilePage.jsx';
import ClaimStatusPage from './pages/ClaimStatusPage.jsx';
import ReviewerQueuePage from './pages/ReviewerQueuePage.jsx';
import ReviewerClaimDetailPage from './pages/ReviewerClaimDetailPage.jsx';

export default function App() {
  return (
    <BizKavachProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/merchant" replace />} />

          {/* Merchant Routes (Screens 1 - 10) */}
          <Route
            path="/merchant"
            element={
              <MerchantLayout>
                <PaytmEntryPage />
              </MerchantLayout>
            }
          />
          <Route
            path="/merchant/onboarding"
            element={
              <MerchantLayout>
                <VoiceOnboardingPage />
              </MerchantLayout>
            }
          />
          <Route
            path="/merchant/risk-assessment"
            element={
              <MerchantLayout>
                <RiskAssessmentPage />
              </MerchantLayout>
            }
          />
          <Route
            path="/merchant/coverage"
            element={
              <MerchantLayout>
                <CustomizeCoveragePage />
              </MerchantLayout>
            }
          />
          <Route
            path="/merchant/dashboard"
            element={
              <MerchantLayout>
                <MerchantDashboardPage />
              </MerchantLayout>
            }
          />
          <Route
            path="/merchant/bills/new"
            element={
              <MerchantLayout>
                <AddPurchaseBillPage />
              </MerchantLayout>
            }
          />
          <Route
            path="/merchant/inventory"
            element={
              <MerchantLayout>
                <InventoryRecordsPage />
              </MerchantLayout>
            }
          />
          <Route
            path="/merchant/claims/new"
            element={
              <MerchantLayout>
                <ReportLossPage />
              </MerchantLayout>
            }
          />
          <Route
            path="/merchant/claims/:id"
            element={
              <MerchantLayout>
                <ClaimFilePage />
              </MerchantLayout>
            }
          />
          <Route
            path="/merchant/claims/:id/status"
            element={
              <MerchantLayout>
                <ClaimStatusPage />
              </MerchantLayout>
            }
          />

          {/* Reviewer Routes (Screens 11 - 12) */}
          <Route
            path="/reviewer"
            element={
              <ReviewerLayout>
                <ReviewerQueuePage />
              </ReviewerLayout>
            }
          />
          <Route
            path="/reviewer/claims/:id"
            element={
              <ReviewerLayout>
                <ReviewerClaimDetailPage />
              </ReviewerLayout>
            }
          />

          <Route path="*" element={<Navigate to="/merchant" replace />} />
        </Routes>
      </BrowserRouter>
    </BizKavachProvider>
  );
}
