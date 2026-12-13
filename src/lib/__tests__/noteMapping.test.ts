import { describe, it, expect } from 'vitest';
import {
  DEFAULT_NOTE_MAPPING,
  PRESET_MAPPINGS,
  parseNote,
  transposeNote,
  getActiveNotesFromGestures,
} from '@/lib/noteMapping';

describe('parseNote', () => {
  it('parses natural and sharp notes with octaves', () => {
    expect(parseNote('C4')).toEqual({ noteName: 'C4', pitchClass: 0, octave: 4 });
    expect(parseNote('F#3')).toEqual({ noteName: 'F#3', pitchClass: 6, octave: 3 });
    expect(parseNote('a4')).toEqual({ noteName: 'A4', pitchClass: 9, octave: 4 });
  });

  it('handles flat enharmonics and missing octaves', () => {
    expect(parseNote('Bb4')).toEqual({ noteName: 'BB4', pitchClass: 10, octave: 4 });
    expect(parseNote('G')).toEqual({ noteName: 'G4', pitchClass: 7, octave: 4 });
  });

  it('falls back gracefully on invalid input', () => {
    expect(parseNote('invalid')).toEqual({ noteName: 'invalid', pitchClass: 0, octave: 4 });
  });
});

describe('transposeNote', () => {
  it('returns the original note when semitones is 0', () => {
    expect(transposeNote('C4', 0)).toBe('C4');
  });

  it('transposes up and down across octave boundaries', () => {
    expect(transposeNote('B4', 1)).toBe('C5');
    expect(transposeNote('C4', -1)).toBe('B3');
    expect(transposeNote('C4', 12)).toBe('C5');
    expect(transposeNote('E2', 5)).toBe('A2');
  });
});

describe('getActiveNotesFromGestures', () => {
  it('returns empty list when both hands are null', () => {
    expect(getActiveNotesFromGestures(null, null, DEFAULT_NOTE_MAPPING)).toEqual([]);
  });

  it('extracts active notes for extended fingers on both hands', () => {
    const notes = getActiveNotesFromGestures(
      { thumb: true, index: false, middle: true, ring: false, pinky: true },
      { thumb: false, index: true, middle: false, ring: false, pinky: false },
      DEFAULT_NOTE_MAPPING
    );

    expect(notes.map((n) => `${n.hand}:${n.finger}:${n.note}`)).toEqual([
      'Left:thumb:C4',
      'Left:middle:E4',
      'Left:pinky:G4',
      'Right:index:B4',
    ]);
  });

  it('contains valid default and preset mappings for all 10 fingers', () => {
    expect(PRESET_MAPPINGS.length).toBeGreaterThanOrEqual(4);
    for (const preset of PRESET_MAPPINGS) {
      expect(Object.keys(preset.mapping.Left)).toHaveLength(5);
      expect(Object.keys(preset.mapping.Right)).toHaveLength(5);
    }
  });
});
