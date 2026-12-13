'use client';

import { useEffect } from 'react';
import { X, ExternalLink } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AboutModal({ isOpen, onClose }: AboutModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        background: 'rgba(0, 0, 0, 0.34)',
        backdropFilter: 'blur(10px)',
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-modal-title"
        style={{
          width: '100%',
          maxWidth: '500px',
          maxHeight: 'min(88dvh, 660px)',
          overflowY: 'auto',
          background: '#ffffff',
          borderRadius: '18px',
          border: '1px solid rgba(0, 0, 0, 0.08)',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.2)',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 id="about-modal-title" style={{ fontSize: '15.5px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
              About Gesture Tune (Chordture)
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>
              Play music with your hands — client-side hand tracking &amp; Web Audio synthesis
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close About and Credits"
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

        <div className="p-3 rounded-[12px] text-[12px] leading-relaxed" style={{ background: 'var(--surface-inset)', color: 'var(--text-secondary)' }}>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>Author</div>
          <div>
            Developed by <strong style={{ color: 'var(--text-primary)' }}>Aniket Atole</strong> — built as a college project at Symbiosis Institute of Technology, Pune.
          </div>
          <div className="mt-2">
            <a
              href="https://github.com/Aniket-git10/gesture-tune"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium underline"
              style={{ color: 'var(--text-primary)' }}
            >
              github.com/Aniket-git10/gesture-tune
              <ExternalLink style={{ width: '11px', height: '11px' }} />
            </a>
          </div>
        </div>

        <div className="p-3 rounded-[12px] text-[12px] leading-relaxed flex flex-col gap-2" style={{ background: 'var(--surface-inset)', color: 'var(--text-secondary)' }}>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Third-Party Assets &amp; Credits</div>
          <div>
            <strong style={{ color: 'var(--text-primary)' }}>3D Sitar Model (CC-BY-4.0):</strong> &ldquo;Classical musical Instrument - Sitar&rdquo; by{' '}
            <a
              href="https://sketchfab.com/natsuboy304"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
              style={{ color: 'var(--text-primary)' }}
            >
              Amagi_Arts
            </a>{' '}
            (
            <a
              href="https://sketchfab.com/3d-models/classical-musical-instrument-sitar-deef326cddd04784be5d704c4fc44533"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
              style={{ color: 'var(--text-primary)' }}
            >
              Sketchfab
            </a>
            ), licensed under{' '}
            <a
              href="http://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
              style={{ color: 'var(--text-primary)' }}
            >
              CC BY 4.0
            </a>
            .
          </div>
          <div>
            <strong style={{ color: 'var(--text-primary)' }}>Hand Landmark Tracking:</strong> MediaPipe Tasks Vision (<code className="text-[11px]">@mediapipe/tasks-vision</code>, Apache-2.0).
          </div>
          <div>
            <strong style={{ color: 'var(--text-primary)' }}>Audio Soundfonts:</strong> FluidR3_GM MIDI.js soundfonts (<code className="text-[11px]">gleitz/midi-js-soundfonts</code>).
          </div>
        </div>

        <div className="flex justify-end">
          <button type="button" onClick={onClose} className="mac-primary-pill">
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
