'use client';

import { useEffect } from 'react';
import { Camera, Hand, Sliders, X } from 'lucide-react';

interface OnboardingOverlayProps {
  isOpen: boolean;
  onDismiss: () => void;
}

const STEPS = [
  {
    step: '1',
    title: 'Allow Camera',
    description: 'Grant browser webcam access. All hand tracking and audio run 100% locally in your browser.',
    icon: Camera,
  },
  {
    step: '2',
    title: 'Show Your Hand',
    description: 'Hold one or both hands in view with good lighting so MediaPipe tracks your 21 hand landmarks.',
    icon: Hand,
  },
  {
    step: '3',
    title: 'Pick a Mode',
    description: 'Choose Finger-to-Note Mapping, 9-Chord Gesture Mode, or the 360° Circular Note Dial in the top bar.',
    icon: Sliders,
  },
];

export function OnboardingOverlay({ isOpen, onDismiss }: OnboardingOverlayProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onDismiss();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onDismiss]);

  if (!isOpen) return null;

  return (
    <div
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onDismiss();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        background: 'rgba(0, 0, 0, 0.36)',
        backdropFilter: 'blur(10px)',
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
        style={{
          width: '100%',
          maxWidth: '460px',
          maxHeight: 'min(92dvh, 620px)',
          overflowY: 'auto',
          background: '#ffffff',
          borderRadius: '18px',
          border: '1px solid rgba(0, 0, 0, 0.08)',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.2)',
          padding: '16px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="onboarding-title"
              style={{ fontSize: '15.5px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}
            >
              Welcome to Chordture
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>
              Play music with your hands in three quick steps:
            </p>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss welcome guide"
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: 'var(--surface-inset)',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <X style={{ width: '14px', height: '14px' }} />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {STEPS.map(({ step, title, description, icon: Icon }) => (
            <div
              key={step}
              className="flex items-start gap-2.5 p-2.5 rounded-[10px]"
              style={{ background: 'var(--surface-inset)' }}
            >
              <div
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '7px',
                  background: '#ffffff',
                  border: '1px solid var(--separator)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-primary)',
                  flexShrink: 0,
                }}
              >
                <Icon style={{ width: '13px', height: '13px' }} />
              </div>
              <div>
                <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {step}. {title}
                </div>
                <p style={{ fontSize: '11.5px', color: 'var(--text-secondary)', margin: '1px 0 0 0', lineHeight: 1.4 }}>
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-end gap-2">
          <button type="button" onClick={onDismiss} className="mac-primary-pill">
            Get Started
          </button>
        </div>
      </div>
    </div>
  );
}
