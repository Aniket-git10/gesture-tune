import { describe, it, expect } from 'vitest';
import {
  detectFingerExtensions,
  FingerStateDebouncer,
  correctHandedness,
} from '@/lib/fingerExtension';
import { Landmark } from '@/types';

function makeOpenHandLandmarks(): Landmark[] {
  // 21 landmarks roughly modeling an upright open hand in normalized [0..1] space
  const pts: Landmark[] = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5, z: 0 }));

  // Wrist & Palm
  pts[0] = { x: 0.5, y: 0.85, z: 0 };
  // Thumb (extended outward to the left)
  pts[1] = { x: 0.44, y: 0.78, z: 0 };
  pts[2] = { x: 0.39, y: 0.72, z: 0 };
  pts[3] = { x: 0.34, y: 0.66, z: 0 };
  pts[4] = { x: 0.29, y: 0.60, z: 0 };
  // Index (straight up)
  pts[5] = { x: 0.44, y: 0.65, z: 0 };
  pts[6] = { x: 0.44, y: 0.55, z: 0 };
  pts[7] = { x: 0.44, y: 0.46, z: 0 };
  pts[8] = { x: 0.44, y: 0.38, z: 0 };
  // Middle (straight up)
  pts[9] = { x: 0.50, y: 0.64, z: 0 };
  pts[10] = { x: 0.50, y: 0.53, z: 0 };
  pts[11] = { x: 0.50, y: 0.43, z: 0 };
  pts[12] = { x: 0.50, y: 0.35, z: 0 };
  // Ring (straight up)
  pts[13] = { x: 0.56, y: 0.66, z: 0 };
  pts[14] = { x: 0.56, y: 0.56, z: 0 };
  pts[15] = { x: 0.56, y: 0.47, z: 0 };
  pts[16] = { x: 0.56, y: 0.39, z: 0 };
  // Pinky (straight up)
  pts[17] = { x: 0.61, y: 0.69, z: 0 };
  pts[18] = { x: 0.61, y: 0.60, z: 0 };
  pts[19] = { x: 0.61, y: 0.52, z: 0 };
  pts[20] = { x: 0.61, y: 0.45, z: 0 };

  return pts;
}

function foldFinger(pts: Landmark[], mcpIdx: number, pipIdx: number, dipIdx: number, tipIdx: number) {
  const mcp = pts[mcpIdx];
  pts[pipIdx] = { x: mcp.x, y: mcp.y - 0.04, z: 0 };
  // Fold sharply back toward palm
  pts[dipIdx] = { x: mcp.x, y: mcp.y + 0.02, z: 0.02 };
  pts[tipIdx] = { x: mcp.x, y: mcp.y + 0.05, z: 0.03 };
}

describe('detectFingerExtensions', () => {
  it('returns all false when landmarks are missing or incomplete', () => {
    expect(detectFingerExtensions([], 'Left')).toEqual({
      thumb: false,
      index: false,
      middle: false,
      ring: false,
      pinky: false,
    });
    expect(detectFingerExtensions(makeOpenHandLandmarks().slice(0, 10), 'Right')).toEqual({
      thumb: false,
      index: false,
      middle: false,
      ring: false,
      pinky: false,
    });
  });

  it('detects all 5 fingers extended on an open hand', () => {
    const open = makeOpenHandLandmarks();
    expect(detectFingerExtensions(open, 'Left')).toEqual({
      thumb: true,
      index: true,
      middle: true,
      ring: true,
      pinky: true,
    });
  });

  it('detects closed fist and peace sign accurately', () => {
    const fist = makeOpenHandLandmarks();
    // Fold thumb across index MCP
    fist[2] = { x: 0.47, y: 0.74, z: 0 };
    fist[3] = { x: 0.45, y: 0.68, z: 0 };
    fist[4] = { x: 0.46, y: 0.66, z: 0 };
    foldFinger(fist, 5, 6, 7, 8);
    foldFinger(fist, 9, 10, 11, 12);
    foldFinger(fist, 13, 14, 15, 16);
    foldFinger(fist, 17, 18, 19, 20);

    expect(detectFingerExtensions(fist, 'Left')).toEqual({
      thumb: false,
      index: false,
      middle: false,
      ring: false,
      pinky: false,
    });

    // Peace sign: extend index & middle on the fist
    const open = makeOpenHandLandmarks();
    const peace = [...fist];
    peace[5] = open[5]; peace[6] = open[6]; peace[7] = open[7]; peace[8] = open[8];
    peace[9] = open[9]; peace[10] = open[10]; peace[11] = open[11]; peace[12] = open[12];
    expect(detectFingerExtensions(peace, 'Left')).toEqual({
      thumb: false,
      index: true,
      middle: true,
      ring: false,
      pinky: false,
    });
  });
});

describe('FingerStateDebouncer', () => {
  it('holds active state across 3 dropped frames and clears on frame 4', () => {
    const debouncer = new FingerStateDebouncer();
    const active = { thumb: false, index: true, middle: false, ring: false, pinky: false };
    const idle = { thumb: false, index: false, middle: false, ring: false, pinky: false };

    expect(debouncer.debounce('Left', active).index).toBe(true);
    expect(debouncer.debounce('Left', idle).index).toBe(true); // drop 1
    expect(debouncer.debounce('Left', idle).index).toBe(true); // drop 2
    expect(debouncer.debounce('Left', idle).index).toBe(true); // drop 3
    expect(debouncer.debounce('Left', idle).index).toBe(false); // drop 4 -> cleared
  });

  it('clears state immediately on reset', () => {
    const debouncer = new FingerStateDebouncer();
    const active = { thumb: true, index: false, middle: false, ring: false, pinky: false };
    const idle = { thumb: false, index: false, middle: false, ring: false, pinky: false };

    debouncer.debounce('Right', active);
    debouncer.reset('Right');
    expect(debouncer.debounce('Right', idle).thumb).toBe(false);
  });
});

describe('correctHandedness', () => {
  it('classifies handedness spatially for mirrored and unmirrored video', () => {
    const leftSideWrist: Landmark[] = [{ x: 0.25, y: 0.8, z: 0 }];
    const rightSideWrist: Landmark[] = [{ x: 0.75, y: 0.8, z: 0 }];

    expect(correctHandedness('Right', leftSideWrist, true, false)).toBe('Left');
    expect(correctHandedness('Left', rightSideWrist, true, false)).toBe('Right');

    // Unmirrored reverses spatial mapping
    expect(correctHandedness('Left', leftSideWrist, false, false)).toBe('Right');
    // Swap flag inverts result
    expect(correctHandedness('Right', leftSideWrist, true, true)).toBe('Right');
  });

  it('falls back to flipped MediaPipe category when landmarks are empty', () => {
    expect(correctHandedness('Left', [], true, false)).toBe('Right');
    expect(correctHandedness('Right', [], true, false)).toBe('Left');
  });
});
