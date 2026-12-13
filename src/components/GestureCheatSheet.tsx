'use client';

import { useState } from 'react';
import { ChevronDown, BookOpen } from 'lucide-react';
import { GESTURE_DEFINITIONS } from '@/lib/inputModes/gestureMode';
import { DIAL_NOTES } from '@/lib/inputModes/circularDialMode';
import { InputModeId } from '@/types';

interface GestureCheatSheetProps {
  currentMode: InputModeId;
}

export function GestureCheatSheet({ currentMode }: GestureCheatSheetProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="gesture-cheat-sheet-content"
        className="w-full flex items-center justify-between px-3 py-2 rounded-[10px] transition-colors cursor-pointer"
        style={{
          background: 'var(--surface-inset)',
          border: '1px solid var(--separator-subtle)',
          color: 'var(--text-primary)',
        }}
      >
        <span className="flex items-center gap-2">
          <BookOpen style={{ width: '13px', height: '13px', color: 'var(--text-secondary)' }} />
          <span style={{ fontSize: '12px', fontWeight: 600 }}>Gesture Cheat Sheet</span>
        </span>
        <ChevronDown
          style={{
            width: '13px',
            height: '13px',
            color: 'var(--text-tertiary)',
            transform: isOpen ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.15s ease',
          }}
        />
      </button>

      {isOpen && (
        <div
          id="gesture-cheat-sheet-content"
          className="flex flex-col gap-2.5 p-3 rounded-[10px]"
          style={{
            background: '#ffffff',
            border: '1px solid var(--separator)',
          }}
        >
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="mac-section-title">Gesture Mode — 9 Open Chords</span>
              {currentMode === 'gesture-mode' && (
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 600,
                    color: '#15803d',
                    background: 'var(--apple-green-bg)',
                    padding: '1px 6px',
                    borderRadius: '4px',
                  }}
                >
                  ACTIVE
                </span>
              )}
            </div>
            <div className="flex flex-col gap-1">
              {GESTURE_DEFINITIONS.map((g) => (
                <div
                  key={g.id}
                  className="flex items-center justify-between gap-2 px-2 py-1 rounded-md text-[11px]"
                  style={{ background: 'var(--surface-inset)' }}
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <span aria-hidden="true">{g.icon}</span>
                    <span className="font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                      {g.symbol} ({g.chordName})
                    </span>
                  </span>
                  <span className="truncate text-right" style={{ color: 'var(--text-secondary)' }}>
                    {g.description}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ height: '1px', background: 'var(--separator-subtle)' }} />

          <div className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            <div>
              <strong style={{ color: 'var(--text-primary)' }}>Finger Mapping:</strong> Extend any combination of Left &amp; Right fingers to sound notes and derive chords live.
            </div>
            <div className="mt-1">
              <strong style={{ color: 'var(--text-primary)' }}>Circular Dial:</strong> Point your index finger across {DIAL_NOTES.length} chromatic sectors ({DIAL_NOTES[0].name}–{DIAL_NOTES[DIAL_NOTES.length - 1].name}).
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
