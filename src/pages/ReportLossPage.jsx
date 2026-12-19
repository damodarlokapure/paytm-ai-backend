import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
  Droplets,
  Flame,
  ImagePlus,
  Laptop,
  LockOpen,
  Mic,
  MicOff,
  MoreHorizontal,
  X,
} from 'lucide-react';
import AppHeader from '../components/AppHeader.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import EvidenceImage from '../components/EvidenceImage.jsx';
import { ErrorStateCard } from '../components/DataStateBanner.jsx';
import { useBizKavachStore } from '../hooks/useBizKavachStore.jsx';
import { INCIDENT_TYPES, ONBOARDING_LANGUAGES } from '../data/seedData.js';

const INCIDENT_ICONS = {
  water: Droplets,
  fire: Flame,
  theft: LockOpen,
  equipment: Laptop,
  other: MoreHorizontal,
};

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_BYTES = 10 * 1024 * 1024;

export default function ReportLossPage() {
  const navigate = useNavigate();
  const {
    state,
    updateDraftLossReport,
    resetDraftLossReport,
    createClaimDraft,
    uploadClaimEvidenceFile,
    fetchClaimById,
  } = useBizKavachStore();
  const { draftLossReport } = state;

  const [recording, setRecording] = useState(false);
  const [formError, setFormError] = useState('');
  const [uploadProgress, setUploadProgress] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const objectUrlsRef = useRef(new Set());

  useEffect(() => {
    return () => {
      for (const url of objectUrlsRef.current) {
        URL.revokeObjectURL(url);
      }
      objectUrlsRef.current.clear();
    };
  }, []);

  const handleVoiceRecord = () => {
    if (recording) {
      setRecording(false);
      return;
    }

    setRecording(true);
    const SpeechRecognition =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.lang =
          draftLossReport.language === 'hi'
            ? 'hi-IN'
            : draftLossReport.language === 'mr'
              ? 'mr-IN'
              : 'en-IN';
        recognition.onresult = (event) => {
          const spoken = event.results?.[0]?.[0]?.transcript;
          if (spoken) {
            updateDraftLossReport({ description: spoken });
          }
          setRecording(false);
        };
        recognition.onerror = () => setRecording(false);
        recognition.onend = () => setRecording(false);
        recognition.start();
        return;
      } catch {
        // Fallback below
      }
    }
    setRecording(false);
  };

  const handlePhotosUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setFormError('');
    const validPhotos = [];
    const errors = [];

    files.forEach((file, idx) => {
      if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        errors.push(`${file.name}: only JPEG, PNG, or WebP images are allowed.`);
        return;
      }
      if (file.size <= 0) {
        errors.push(`${file.name}: file cannot be empty.`);
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        errors.push(`${file.name}: exceeds the 10 MB limit.`);
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      objectUrlsRef.current.add(objectUrl);
      const nextIndex = draftLossReport.photos.length + validPhotos.length + 1;
      validPhotos.push({
        id: `photo-${Date.now()}-${idx}`,
        label: `Photo ${nextIndex}`,
        title: `Photo ${nextIndex} — ${file.name}`,
        meta: 'Original damage photo',
        tag: 'Original photo',
        type: 'photo',
        src: objectUrl,
        file,
        uploaded: false,
        uploadError: '',
      });
    });

    if (errors.length > 0) {
      setFormError(errors.join(' '));
    }
    if (validPhotos.length > 0) {
      updateDraftLossReport({
        photos: [...draftLossReport.photos, ...validPhotos],
      });
    }
    e.target.value = '';
  };

  const handleRemovePhoto = (photoId) => {
    const target = draftLossReport.photos.find((p) => p.id === photoId);
    if (target?.src && objectUrlsRef.current.has(target.src)) {
      URL.revokeObjectURL(target.src);
      objectUrlsRef.current.delete(target.src);
    }
    updateDraftLossReport({
      photos: draftLossReport.photos.filter((p) => p.id !== photoId),
    });
  };

  const handleContinue = async () => {
    setFormError('');
    const description = (draftLossReport.description || '').trim();
    if (!description) {
      setFormError('Please describe what happened before continuing.');
      return;
    }

    setIsProcessing(true);
    try {
      let claimId = draftLossReport.createdClaimId;
      if (!claimId) {
        setUploadProgress('Creating claim draft...');
        const created = await createClaimDraft({
          incidentType: draftLossReport.incidentType || 'Water Damage',
          originalDescription: description,
        });
        claimId = created.id;
        updateDraftLossReport({ createdClaimId: claimId });
      }

      let currentPhotos = [...draftLossReport.photos];
      const pendingPhotos = currentPhotos.filter((p) => !p.uploaded && p.file instanceof File);
      let failedCount = 0;

      for (let i = 0; i < pendingPhotos.length; i++) {
        const photo = pendingPhotos[i];
        setUploadProgress(`Uploading photo ${i + 1} of ${pendingPhotos.length}...`);
        try {
          await uploadClaimEvidenceFile(claimId, {
            file: photo.file,
            type: 'PHOTO',
            label: photo.label,
            title: photo.title,
            tag: 'Original photo',
          });
          currentPhotos = currentPhotos.map((p) =>
            p.id === photo.id ? { ...p, uploaded: true, uploadError: '' } : p
          );
          updateDraftLossReport({ photos: currentPhotos });
        } catch (err) {
          failedCount += 1;
          const msg = err?.message || 'Upload failed';
          currentPhotos = currentPhotos.map((p) =>
            p.id === photo.id ? { ...p, uploadError: msg } : p
          );
          updateDraftLossReport({ photos: currentPhotos });
        }
      }

      if (failedCount > 0) {
        setFormError(
          `${failedCount} photo(s) failed to upload. Your claim draft (${claimId}) and any uploaded photos are saved — click Continue to retry failed uploads.`
        );
        return;
      }

      setUploadProgress('Loading claim file...');
      await fetchClaimById(claimId);
      resetDraftLossReport();
      navigate(`/merchant/claims/${claimId}`);
    } catch (err) {
      setFormError(err?.message || 'Unable to create claim draft. Please try again.');
    } finally {
      setIsProcessing(false);
      setUploadProgress('');
    }
  };

  const hasFailedUploads = draftLossReport.photos.some((p) => Boolean(p.uploadError));

  return (
    <>
      <AppHeader
        title="Report a loss"
        subtitle="Tell us what happened. You can speak or type."
        backTo="/merchant/dashboard"
        backLabel="Back to BizKavach Dashboard"
      />

      <main className="flex-1 p-lg flex flex-col gap-lg pb-24">
        {formError && <ErrorStateCard message={formError} />}

        {/* Incident Selection */}
        <section className="flex flex-col gap-sm">
          <h2 className="font-title text-title-md text-secondary">
            What type of incident occurred?
          </h2>
          <div className="grid grid-cols-2 gap-sm">
            {INCIDENT_TYPES.map((item) => {
              const Icon = INCIDENT_ICONS[item.icon] || MoreHorizontal;
              const selected = draftLossReport.incidentType === item.id;
              const isFullWidth = item.id === 'Other';
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={Boolean(draftLossReport.createdClaimId)}
                  onClick={() => updateDraftLossReport({ incidentType: item.id })}
                  className={`rounded-lg p-md flex items-center gap-sm text-left transition-colors ${
                    isFullWidth ? 'col-span-2' : ''
                  } ${
                    selected
                      ? 'bg-primary-container border-2 border-primary'
                      : 'bg-surface border border-outline hover:border-outline-strong'
                  }`}
                >
                  <Icon
                    className={`w-[22px] h-[22px] shrink-0 ${
                      selected ? 'text-secondary' : 'text-on-surface-secondary'
                    }`}
                    aria-hidden="true"
                  />
                  <span
                    className={`font-title text-title-sm ${
                      selected ? 'text-secondary' : 'text-on-surface'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Incident Description */}
        <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md">
          <div className="flex items-center justify-between gap-sm flex-wrap">
            <h2 className="font-title text-title-md text-secondary">
              Describe what happened
            </h2>
            <div className="flex items-center gap-xs">
              {ONBOARDING_LANGUAGES.map((lang) => {
                const active = draftLossReport.language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => updateDraftLossReport({ language: lang.code })}
                    className={`px-sm py-xs rounded-full font-label text-label-sm transition-colors ${
                      active
                        ? 'bg-primary-container text-on-primary-container'
                        : 'bg-surface-subtle text-on-surface-secondary'
                    }`}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleVoiceRecord}
            className={`w-full min-h-[48px] px-lg rounded-lg border flex items-center justify-center gap-sm font-label text-label-md transition-colors ${
              recording
                ? 'bg-primary border-primary text-on-primary'
                : 'bg-primary-container border-primary text-on-primary-container'
            }`}
          >
            {recording ? (
              <MicOff className="w-[22px] h-[22px]" aria-hidden="true" />
            ) : (
              <Mic className="w-[22px] h-[22px]" aria-hidden="true" />
            )}
            <span>
              {recording
                ? 'Listening... tap to stop'
                : 'Tap to record voice statement'}
            </span>
          </button>

          <textarea
            rows={3}
            aria-label="Describe what happened"
            placeholder="Describe what happened (e.g. heavy rain entered the shop and damaged rice bags)..."
            value={draftLossReport.description}
            onChange={(e) => {
              setFormError('');
              updateDraftLossReport({ description: e.target.value });
            }}
            className="w-full rounded bg-surface border border-outline-strong p-md font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
          />
        </section>

        {/* Photograph Evidence */}
        <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-secondary">
              Photograph evidence
            </h2>
            <span className="font-label text-label-sm text-on-surface-muted tabular-nums">
              {draftLossReport.photos.length}{' '}
              {draftLossReport.photos.length === 1 ? 'photo' : 'photos'} added
            </span>
          </div>

          <input
            ref={cameraInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            onChange={handlePhotosUpload}
            className="hidden"
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handlePhotosUpload}
            className="hidden"
          />

          <div className="grid grid-cols-2 gap-sm">
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-xs min-h-[48px] px-md rounded bg-primary text-on-primary font-label text-label-md hover:bg-primary-container transition-colors disabled:opacity-60"
            >
              <Camera className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Take a photo</span>
            </button>
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => galleryInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-xs min-h-[48px] px-md rounded bg-surface text-secondary border border-outline-strong font-label text-label-md hover:bg-surface-subtle transition-colors disabled:opacity-60"
            >
              <ImagePlus className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Upload from gallery</span>
            </button>
          </div>

          {/* Uploaded Thumbnails */}
          {draftLossReport.photos.length === 0 ? (
            <p className="font-body text-body-sm text-on-surface-muted text-center py-md">
              Select one or more damage photographs (JPEG, PNG, or WebP, max 10 MB each).
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-md pt-xs">
              {draftLossReport.photos.map((photo) => (
                <div
                  key={photo.id}
                  className="relative rounded-lg border border-outline overflow-hidden bg-surface-canvas"
                >
                  <EvidenceImage
                    src={photo.src}
                    alt={photo.title}
                    className="w-full h-28 object-cover"
                    fallbackLabel={photo.label}
                    type="photo"
                  />
                  {!photo.uploaded && !isProcessing && (
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(photo.id)}
                      aria-label={`Remove ${photo.label}`}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-surface/90 text-secondary flex items-center justify-center shadow-sm"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                  {photo.uploaded && (
                    <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-xs px-xs py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                      <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                      <span>Uploaded</span>
                    </span>
                  )}
                  <p className="px-sm py-xs font-label text-label-sm text-on-surface-secondary truncate">
                    {photo.label}
                  </p>
                  {photo.uploadError && (
                    <p className="px-sm pb-xs font-body text-body-sm text-on-error-container">
                      {photo.uploadError}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <div className="bg-surface border-t border-outline p-lg sticky bottom-0 z-20 flex flex-col gap-xs">
        {uploadProgress && (
          <p className="font-label text-label-sm text-secondary text-center">
            {uploadProgress}
          </p>
        )}
        <PrimaryButton onClick={handleContinue} disabled={isProcessing}>
          <span>
            {isProcessing
              ? uploadProgress || 'Saving claim...'
              : hasFailedUploads
                ? 'Retry failed uploads'
                : 'Continue'}
          </span>
        </PrimaryButton>
      </div>
    </>
  );
}
