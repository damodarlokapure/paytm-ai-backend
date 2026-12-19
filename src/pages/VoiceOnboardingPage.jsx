import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppHeader from '../components/AppHeader.jsx';
import VoiceRecorder from '../components/VoiceRecorder.jsx';
import EditableProfile from '../components/EditableProfile.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import { ErrorStateCard, LoadingStateCard } from '../components/DataStateBanner.jsx';
import { useBizKavachStore } from '../hooks/useBizKavachStore.jsx';
import { simulateDemoTranscriptExtraction } from '../services/bizKavachService.js';

export default function VoiceOnboardingPage() {
  const navigate = useNavigate();
  const {
    state,
    isLoading,
    error,
    retryLoad,
    isSavingProfile,
    updateMerchantProfile,
    confirmMerchantProfile,
  } = useBizKavachStore();
  const { merchantProfile } = state;
  const [saveError, setSaveError] = useState('');

  const handleSelectLanguage = (code, sampleTranscript) => {
    setSaveError('');
    updateMerchantProfile({
      language: code,
      voiceTranscript: sampleTranscript,
    });
  };

  const handleTranscriptCaptured = (transcript) => {
    setSaveError('');
    const extracted = simulateDemoTranscriptExtraction(
      merchantProfile.language,
      transcript
    );
    updateMerchantProfile({
      voiceTranscript: transcript,
      ...extracted,
    });
  };

  const handleConfirm = async () => {
    setSaveError('');
    try {
      await confirmMerchantProfile();
      navigate('/merchant/risk-assessment');
    } catch (err) {
      setSaveError(err?.message || 'Unable to save business details. Please try again.');
    }
  };

  return (
    <>
      <AppHeader
        kicker="BizKavach · Step 1 of 3"
        title="Tell us about your shop"
        backTo="/merchant"
        backLabel="Back to Paytm Home"
      />

      <main className="flex-1 p-lg flex flex-col gap-lg pb-24">
        {isLoading && <LoadingStateCard message="Loading business profile..." />}
        {!isLoading && error && <ErrorStateCard message={error} onRetry={retryLoad} />}
        {saveError && <ErrorStateCard message={saveError} />}

        <VoiceRecorder
          language={merchantProfile.language}
          transcript={merchantProfile.voiceTranscript}
          onSelectLanguage={handleSelectLanguage}
          onTranscriptCaptured={handleTranscriptCaptured}
        />

        <EditableProfile
          profile={merchantProfile}
          onChange={(updates) => {
            setSaveError('');
            updateMerchantProfile(updates);
          }}
        />
      </main>

      <div className="bg-surface border-t border-outline p-lg sticky bottom-0 z-20">
        <PrimaryButton onClick={handleConfirm} disabled={isLoading || isSavingProfile}>
          <span>{isSavingProfile ? 'Saving business details...' : 'Confirm business details'}</span>
        </PrimaryButton>
      </div>
    </>
  );
}
