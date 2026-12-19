import React, { useState } from 'react';
import { AudioLines, Mic, MicOff } from 'lucide-react';
import { ONBOARDING_LANGUAGES } from '../data/seedData.js';

export default function VoiceRecorder({
  language,
  transcript,
  onSelectLanguage,
  onTranscriptCaptured,
}) {
  const [recording, setRecording] = useState(false);
  const [editableMode, setEditableMode] = useState(false);

  const handleToggleMic = () => {
    if (!recording) {
      setRecording(true);
      const SpeechRecognition =
        typeof window !== 'undefined' &&
        (window.SpeechRecognition || window.webkitSpeechRecognition);

      if (SpeechRecognition) {
        try {
          const recognition = new SpeechRecognition();
          recognition.lang =
            language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';
          recognition.interimResults = false;
          recognition.maxAlternatives = 1;
          recognition.onresult = (event) => {
            const spoken = event.results?.[0]?.[0]?.transcript;
            if (spoken && onTranscriptCaptured) {
              onTranscriptCaptured(`"${spoken}"`);
            }
            setRecording(false);
          };
          recognition.onerror = () => {
            setRecording(false);
          };
          recognition.onend = () => {
            setRecording(false);
          };
          recognition.start();
          return;
        } catch {
          // Fallback to demo capture toggle
        }
      }
    } else {
      setRecording(false);
    }
  };

  return (
    <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col items-center text-center gap-md">
      <p className="font-body text-body-md text-on-surface-secondary">
        You can speak instead of filling out a long form.
      </p>

      {/* Language Chips */}
      <div
        className="flex items-center justify-center gap-sm"
        role="group"
        aria-label="Select spoken language"
      >
        {ONBOARDING_LANGUAGES.map((lang) => {
          const active = language === lang.code;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => onSelectLanguage(lang.code, lang.sampleTranscript)}
              className={`px-md py-xs rounded-full border font-label text-label-md transition-colors whitespace-nowrap ${
                active
                  ? 'border-primary bg-primary-container text-on-primary-container'
                  : 'border-outline-strong bg-surface text-on-surface-secondary hover:bg-surface-subtle'
              }`}
            >
              <span>{lang.label}</span>
            </button>
          );
        })}
      </div>

      {/* Large Circular Microphone Button */}
      <div className="py-sm flex flex-col items-center gap-md">
        <button
          type="button"
          onClick={handleToggleMic}
          aria-label={recording ? 'Stop listening' : 'Tap and speak'}
          className={`w-20 h-20 rounded-full border-2 border-primary flex items-center justify-center shadow-sm transition-transform active:scale-95 ${
            recording
              ? 'bg-primary text-on-primary'
              : 'bg-primary-container text-secondary'
          }`}
        >
          {recording ? (
            <MicOff className="w-9 h-9" aria-hidden="true" />
          ) : (
            <Mic className="w-9 h-9" aria-hidden="true" />
          )}
        </button>

        <div className="flex flex-col items-center gap-xs">
          <span className="font-label text-label-lg text-secondary">
            {recording ? 'Listening... tap to stop' : 'Tap and speak'}
          </span>
          <div className="flex items-center gap-xs h-5" aria-hidden="true">
            <span className={`w-1 rounded-full bg-primary transition-all ${recording ? 'h-4' : 'h-2'}`} />
            <span className={`w-1 rounded-full bg-primary transition-all ${recording ? 'h-5' : 'h-4'}`} />
            <span className={`w-1 rounded-full bg-primary transition-all ${recording ? 'h-2' : 'h-3'}`} />
            <span className={`w-1 rounded-full bg-primary transition-all ${recording ? 'h-5' : 'h-5'}`} />
            <span className={`w-1 rounded-full bg-primary transition-all ${recording ? 'h-3' : 'h-2'}`} />
            <span className={`w-1 rounded-full bg-primary transition-all ${recording ? 'h-5' : 'h-4'}`} />
            <span className={`w-1 rounded-full bg-primary transition-all ${recording ? 'h-2' : 'h-3'}`} />
          </div>
        </div>
      </div>

      {/* Example Voice Transcript */}
      <div className="w-full bg-surface-canvas rounded border border-outline p-md text-left">
        <div className="flex items-center justify-between gap-xs mb-xs">
          <div className="flex items-center gap-xs">
            <AudioLines className="w-4 h-4 text-secondary" aria-hidden="true" />
            <span className="font-label text-label-sm text-secondary">
              Voice transcript
            </span>
          </div>
          <button
            type="button"
            onClick={() => setEditableMode((prev) => !prev)}
            className="font-label text-label-sm text-secondary underline"
          >
            {editableMode ? 'Done' : 'Edit text'}
          </button>
        </div>
        {editableMode ? (
          <textarea
            rows={2}
            value={transcript}
            onChange={(e) => onTranscriptCaptured(e.target.value)}
            aria-label="Edit voice transcript"
            className="w-full rounded bg-surface border border-outline-strong p-sm font-body text-body-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
          />
        ) : (
          <p className="font-body text-body-sm text-on-surface-secondary italic text-pretty">
            {transcript}
          </p>
        )}
      </div>
    </section>
  );
}
