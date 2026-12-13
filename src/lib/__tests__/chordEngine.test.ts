import { describe, it, expect, vi, afterEach } from 'vitest';
import { recognizeChord, ChordHysteresisStabilizer } from '@/lib/chordEngine';
import { parseNote } from '@/lib/noteMapping';
import { ActiveNoteInfo, Finger, Hand } from '@/types';

function makeNote(note: string, hand: Hand = 'Left', finger: Finger = 'index'): ActiveNoteInfo {
  const { pitchClass, octave } = parseNote(note);
  return { note, hand, finger, pitchClass, octave };
}

describe('recognizeChord', () => {
  it('returns none when activeNotes is empty', () => {
    const res = recognizeChord([]);
    expect(res.type).toBe('none');
    expect(res.notes).toEqual([]);
    expect(res.confidence).toBe(0);
  });

  it('recognizes a single note (including duplicate octaves)', () => {
    const res = recognizeChord([makeNote('C4', 'Left', 'thumb'), makeNote('C5', 'Right', 'middle')]);
    expect(res.type).toBe('single');
    expect(res.root).toBe('C');
    expect(res.symbol).toBe('C');
    expect(res.confidence).toBe(1);
  });

  it('recognizes two-note intervals', () => {
    const fifth = recognizeChord([makeNote('C4'), makeNote('G4')]);
    expect(fifth.type).toBe('interval');
    expect(fifth.quality).toBe('Perfect 5th');
    expect(fifth.intervals).toEqual(['P5']);

    const tritone = recognizeChord([makeNote('C4'), makeNote('F#4')]);
    expect(tritone.type).toBe('interval');
    expect(tritone.quality).toBe('Tritone / Diminished 5th');
  });

  it('recognizes root-position and inverted triads', () => {
    const cMaj = recognizeChord([makeNote('C4'), makeNote('E4'), makeNote('G4')]);
    expect(cMaj.type).toBe('chord');
    expect(cMaj.root).toBe('C');
    expect(cMaj.quality).toBe('Major');

    // First inversion of C Major (E4, G4, C5)
    const cMajInv = recognizeChord([makeNote('E4'), makeNote('G4'), makeNote('C5')]);
    expect(cMajInv.type).toBe('chord');
    expect(cMajInv.root).toBe('C');
    expect(cMajInv.quality).toBe('Major');

    const aMin = recognizeChord([makeNote('A3'), makeNote('C4'), makeNote('E4')]);
    expect(aMin.symbol).toBe('Am');
    expect(aMin.quality).toBe('Minor');
  });

  it('recognizes 7th and suspended chords', () => {
    const g7 = recognizeChord([makeNote('G3'), makeNote('B3'), makeNote('D4'), makeNote('F4')]);
    expect(g7.symbol).toBe('G7');
    expect(g7.quality).toBe('Dominant 7th');

    const dSus4 = recognizeChord([makeNote('D4'), makeNote('G4'), makeNote('A4')]);
    expect(dSus4.symbol).toBe('Dsus4');
  });

  it('falls back to extended subset match or custom tone cluster for complex voicings', () => {
    // C Major triad + F# (non-standard extension -> subset match)
    const subset = recognizeChord([makeNote('C4'), makeNote('E4'), makeNote('G4'), makeNote('F#4')]);
    expect(subset.type).toBe('chord');
    expect(subset.confidence).toBe(0.8);

    // Chromatic cluster C, C#, D -> no triad/chord template matches
    const cluster = recognizeChord([makeNote('C4'), makeNote('C#4'), makeNote('D4')]);
    expect(cluster.type).toBe('chord');
    expect(cluster.quality).toBe('Custom Tone Cluster');
    expect(cluster.confidence).toBe(0.6);
  });
});

describe('ChordHysteresisStabilizer', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('holds previous stable chord until hysteresisMs elapses on new notes', () => {
    let now = 1000;
    vi.spyOn(performance, 'now').mockImplementation(() => now);

    const stabilizer = new ChordHysteresisStabilizer();
    const cMajNotes = [makeNote('C4'), makeNote('E4'), makeNote('G4')];
    const aMinNotes = [makeNote('A3'), makeNote('C4'), makeNote('E4')];

    // Initial detection locks after hysteresis
    stabilizer.update(cMajNotes, 180);
    now = 1200;
    const locked = stabilizer.update(cMajNotes, 180);
    expect(locked.symbol).toBe('C');

    // Transient switch to Am for 50ms -> still returns stable C
    now = 1250;
    const duringTransient = stabilizer.update(aMinNotes, 180);
    expect(duringTransient.symbol).toBe('C');

    // Held for >= 180ms -> commits Am
    now = 1450;
    const committed = stabilizer.update(aMinNotes, 180);
    expect(committed.symbol).toBe('Am');
  });
});
