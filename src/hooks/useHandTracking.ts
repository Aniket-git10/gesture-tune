'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { getHandLandmarker } from '@/lib/handDetection';
import { detectFingerExtensions, correctHandedness, FingerStateDebouncer } from '@/lib/fingerExtension';
import { loadSavedMapping, saveMapping } from '@/lib/noteMapping';
import { ChordHysteresisStabilizer, recognizeChord } from '@/lib/chordEngine';
import { audioSynth } from '@/lib/audioSynth';
import {
  HandDetectionData,
  ActiveNoteInfo,
  ChordResult,
  NoteMappingConfig,
  AppSettings,
} from '@/types';

import { getInputModeHandler } from '@/lib/inputModes/registry';

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8], // Index
  [5, 9], [9, 10], [10, 11], [11, 12], // Middle
  [9, 13], [13, 14], [14, 15], [15, 16], // Ring
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20] // Pinky & Palm base
];

const DEFAULT_SETTINGS: AppSettings = {
  inputMode: 'finger-mapping',
  instrumentId: 'piano',
  capoFret: 0,
  cameraDeviceId: '',
  mirrorVideo: true,
  swapHandedness: false,
  hysteresisMs: 180,
  showSkeleton: true,
  showLandmarkDots: true,
  soundEnabled: true,
  synthVolume: 0.6,
  synthWaveform: 'sine',
  showPerfHud: false,
};

export type TrackingErrorType = 'permission-denied' | 'no-camera' | 'model-load' | 'unknown';

export interface PerfMetrics {
  fps: number;
  latencyMs: number;
}

export function useHandTracking() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadingStage, setLoadingStage] = useState<string>('Initializing MediaPipe Vision WASM…');
  const [error, setError] = useState<string | null>(null);
  const [errorType, setErrorType] = useState<TrackingErrorType | null>(null);
  const [retryCount, setRetryCount] = useState<number>(0);
  const [activeNotes, setActiveNotes] = useState<ActiveNoteInfo[]>([]);
  const [chordResult, setChordResult] = useState<ChordResult>(recognizeChord([]));
  const [activeGestureId, setActiveGestureId] = useState<string | undefined>(undefined);
  const [detectedHands, setDetectedHands] = useState<HandDetectionData[]>([]);
  const [availableDevices, setAvailableDevices] = useState<MediaDeviceInfo[]>([]);
  const [perfMetrics, setPerfMetrics] = useState<PerfMetrics>({ fps: 0, latencyMs: 0 });

  const [mappingConfig, setMappingConfig] = useState<NoteMappingConfig>(loadSavedMapping());
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  const stabilizerRef = useRef<ChordHysteresisStabilizer>(new ChordHysteresisStabilizer());
  const debouncerRef = useRef<FingerStateDebouncer>(new FingerStateDebouncer());
  const animFrameIdRef = useRef<number | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);

  // Deduplication refs to avoid unnecessary React re-renders during steady or idle frames
  const prevHandsEmptyRef = useRef<boolean>(true);
  const prevHandsFingerprintRef = useRef<string>('');
  const prevNotesKeyRef = useRef<string>('');
  const prevChordKeyRef = useRef<string>('');
  const prevGestureIdRef = useRef<string | undefined>(undefined);

  // Perf HUD accumulators (sampled every ~500 ms only when showPerfHud is enabled)
  const perfWindowStartRef = useRef<number>(0);
  const perfFrameCountRef = useRef<number>(0);
  const perfLatencySumRef = useRef<number>(0);

  const settingsRef = useRef(settings);
  const mappingConfigRef = useRef(mappingConfig);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    mappingConfigRef.current = mappingConfig;
  }, [mappingConfig]);

  // Stop current audio voices on input mode, capo fret, or instrument change
  useEffect(() => {
    audioSynth.stopAll();
  }, [settings.inputMode, settings.capoFret, settings.instrumentId]);

  // Initialize and unlock Audio Context & Sync Instrument
  useEffect(() => {
    audioSynth.setVolume(settings.synthVolume);
    audioSynth.setEnabled(settings.soundEnabled);
    if (settings.instrumentId) {
      audioSynth.setInstrument(settings.instrumentId);
    }
  }, [settings.synthVolume, settings.soundEnabled, settings.instrumentId]);

  const updateMappingConfig = useCallback((newConfig: NoteMappingConfig) => {
    setMappingConfig(newConfig);
    saveMapping(newConfig);
  }, []);

  const updateSettings = useCallback((newSettings: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
    if (
      newSettings.inputMode !== undefined ||
      newSettings.capoFret !== undefined ||
      newSettings.instrumentId !== undefined
    ) {
      audioSynth.stopAll();
      prevNotesKeyRef.current = '';
      prevChordKeyRef.current = '';
      prevGestureIdRef.current = undefined;
      setActiveNotes([]);
      setChordResult(recognizeChord([]));
      setActiveGestureId(undefined);
    }
    if (newSettings.showPerfHud !== undefined) {
      perfWindowStartRef.current = 0;
      perfFrameCountRef.current = 0;
      perfLatencySumRef.current = 0;
      if (!newSettings.showPerfHud) {
        setPerfMetrics({ fps: 0, latencyMs: 0 });
      }
    }
  }, []);

  const refreshDevices = useCallback(async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.mediaDevices?.enumerateDevices) {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = devices.filter((d) => d.kind === 'videoinput');
        setAvailableDevices(videoInputs);
      }
    } catch (e) {
      console.warn('Could not enumerate media devices', e);
    }
  }, []);

  const retryConnection = useCallback(() => {
    setRetryCount((c) => c + 1);
  }, []);

  // Native Canvas Skeleton Rendering
  const drawSkeleton = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number, hands: HandDetectionData[]) => {
      ctx.clearRect(0, 0, width, height);

      if (!settingsRef.current.showSkeleton && !settingsRef.current.showLandmarkDots) return;

      for (const handData of hands) {
        const landmarks = handData.landmarks;
        if (!landmarks || landmarks.length < 21) continue;

        // Draw Bone Connections
        if (settingsRef.current.showSkeleton) {
          ctx.lineWidth = 3;
          ctx.strokeStyle = handData.hand === 'Left' ? 'rgba(0, 243, 255, 0.7)' : 'rgba(168, 85, 247, 0.7)';

          for (const [i, j] of HAND_CONNECTIONS) {
            const p1 = landmarks[i];
            const p2 = landmarks[j];
            if (p1 && p2) {
              ctx.beginPath();
              ctx.moveTo(p1.x * width, p1.y * height);
              ctx.lineTo(p2.x * width, p2.y * height);
              ctx.stroke();
            }
          }
        }

        // Draw Fingertip & Joint Dots
        if (settingsRef.current.showLandmarkDots) {
          const isLeft = handData.hand === 'Left';
          for (let i = 0; i < landmarks.length; i++) {
            const pt = landmarks[i];
            const isTip = [4, 8, 12, 16, 20].includes(i);
            ctx.beginPath();
            ctx.arc(pt.x * width, pt.y * height, isTip ? 6 : 3, 0, 2 * Math.PI);
            ctx.fillStyle = isTip
              ? isLeft ? '#00f3ff' : '#c084fc'
              : isLeft ? '#0284c7' : '#7e22ce';
            ctx.shadowColor = isTip ? (isLeft ? '#00f3ff' : '#c084fc') : 'transparent';
            ctx.shadowBlur = isTip ? 10 : 0;
            ctx.fill();
          }
        }
      }
    },
    []
  );

  // Initialize MediaPipe & Start Detection Loop
  useEffect(() => {
    let isSubscribed = true;
    let stream: MediaStream | null = null;

    async function startCameraAndTracking() {
      try {
        setIsLoading(true);
        setError(null);
        setErrorType(null);
        setLoadingStage('Loading MediaPipe HandLandmarker model…');
        await refreshDevices();

        let landmarker;
        try {
          landmarker = await getHandLandmarker();
        } catch (modelErr) {
          if (!isSubscribed) return;
          setIsLoading(false);
          setErrorType('model-load');
          setError(
            modelErr instanceof Error
              ? modelErr.message
              : 'Failed to load MediaPipe hand tracking model. Check your internet connection and retry.'
          );
          return;
        }
        if (!isSubscribed) return;

        if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
          setIsLoading(false);
          setErrorType('no-camera');
          setError('Camera API is unavailable in this browser or requires a secure (HTTPS / localhost) context.');
          return;
        }

        setLoadingStage('Requesting camera access…');
        const constraints: MediaStreamConstraints = {
          video: settingsRef.current.cameraDeviceId
            ? { deviceId: { exact: settingsRef.current.cameraDeviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }
            : { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        };

        stream = await navigator.mediaDevices.getUserMedia(constraints);
        if (!isSubscribed) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        await refreshDevices();
        setIsLoading(false);

        // Frame Detection Loop
        const detectFrame = () => {
          if (!isSubscribed) return;
          const video = videoRef.current;

          if (video && video.readyState >= 2) {
            if (video.currentTime !== lastVideoTimeRef.current) {
              lastVideoTimeRef.current = video.currentTime;
              const frameStart = performance.now();
              const currentSettings = settingsRef.current;
              const currentMapping = mappingConfigRef.current;

              let results;
              try {
                results = landmarker.detectForVideo(video, frameStart);
              } catch (frameErr) {
                console.warn('Frame detection error:', frameErr);
                animFrameIdRef.current = requestAnimationFrame(detectFrame);
                return;
              }

              const processedHands: HandDetectionData[] = [];
              if (results.landmarks && results.handedness) {
                for (let i = 0; i < results.landmarks.length; i++) {
                  const rawLandmarks = results.landmarks[i];
                  const handednessCategory = results.handedness[i]?.[0]?.categoryName || 'Left';
                  const score = results.handedness[i]?.[0]?.score || 0.9;

                  const correctHand = correctHandedness(
                    handednessCategory,
                    rawLandmarks,
                    currentSettings.mirrorVideo,
                    currentSettings.swapHandedness
                  );

                  const rawFingerState = detectFingerExtensions(rawLandmarks, correctHand);
                  const fingerState = debouncerRef.current.debounce(correctHand, rawFingerState);

                  processedHands.push({
                    hand: correctHand,
                    landmarks: rawLandmarks,
                    fingers: fingerState,
                    score,
                  });
                }
              }

              // Reset debouncer if a hand was completely removed from view
              const detectedLeft = processedHands.some(h => h.hand === 'Left');
              const detectedRight = processedHands.some(h => h.hand === 'Right');
              if (!detectedLeft) debouncerRef.current.reset('Left');
              if (!detectedRight) debouncerRef.current.reset('Right');

              // Canvas Skeleton Rendering
              if (canvasRef.current) {
                const canvas = canvasRef.current;
                if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
                  canvas.width = video.videoWidth || 1280;
                  canvas.height = video.videoHeight || 720;
                }
                const ctx = canvas.getContext('2d');
                if (ctx) {
                  drawSkeleton(ctx, canvas.width, canvas.height, processedHands);
                }
              }

              // Modular Input Mode Processing (Finger Mapping vs Gesture Mode)
              const handler = getInputModeHandler(currentSettings.inputMode);
              const inputResult = handler.processInput(
                processedHands,
                currentMapping,
                currentSettings,
                stabilizerRef.current
              );

              // Avoid idle / redundant React re-renders:
              // In circular-keyboard mode we need landmark[8] cursor coordinates while hands are tracked;
              // otherwise only re-render detectedHands when hand presence or finger states change.
              const isCircularMode = currentSettings.inputMode === 'circular-keyboard';
              const handsEmpty = processedHands.length === 0;
              const handsFingerprint = isCircularMode
                ? processedHands
                    .map((h) => `${h.hand}:${h.landmarks[8]?.x.toFixed(3) ?? ''},${h.landmarks[8]?.y.toFixed(3) ?? ''}`)
                    .join('|')
                : processedHands
                    .map(
                      (h) =>
                        `${h.hand}:${Number(h.fingers.thumb)}${Number(h.fingers.index)}${Number(h.fingers.middle)}${Number(h.fingers.ring)}${Number(h.fingers.pinky)}`
                    )
                    .join('|');

              if (!(handsEmpty && prevHandsEmptyRef.current) && handsFingerprint !== prevHandsFingerprintRef.current) {
                prevHandsEmptyRef.current = handsEmpty;
                prevHandsFingerprintRef.current = handsFingerprint;
                setDetectedHands(processedHands);
              } else if (handsEmpty && !prevHandsEmptyRef.current) {
                prevHandsEmptyRef.current = true;
                prevHandsFingerprintRef.current = '';
                setDetectedHands([]);
              }

              const notesKey = inputResult.activeNotes
                .map((n) => `${n.hand}:${n.finger}:${n.note}`)
                .join(',');
              if (notesKey !== prevNotesKeyRef.current) {
                prevNotesKeyRef.current = notesKey;
                setActiveNotes(inputResult.activeNotes);
              }

              const cr = inputResult.chordResult;
              const chordKey = `${cr.type}|${cr.chordName}|${cr.symbol}|${cr.quality}|${cr.notes.join(',')}`;
              if (chordKey !== prevChordKeyRef.current) {
                prevChordKeyRef.current = chordKey;
                setChordResult(cr);
              }

              if (inputResult.activeGestureId !== prevGestureIdRef.current) {
                prevGestureIdRef.current = inputResult.activeGestureId;
                setActiveGestureId(inputResult.activeGestureId);
              }

              // State-Based Audio Management
              if (currentSettings.soundEnabled) {
                const activeNoteNames = inputResult.activeNotes.map((n) => n.note);
                audioSynth.updateActiveNotes(activeNoteNames);
              }

              // Optional Performance HUD measurement (sampled every 500 ms when enabled)
              if (currentSettings.showPerfHud) {
                const frameEnd = performance.now();
                const frameLatency = frameEnd - frameStart;
                if (perfWindowStartRef.current === 0) {
                  perfWindowStartRef.current = frameEnd;
                }
                perfFrameCountRef.current += 1;
                perfLatencySumRef.current += frameLatency;

                const elapsed = frameEnd - perfWindowStartRef.current;
                if (elapsed >= 500) {
                  const fps = Math.round((perfFrameCountRef.current * 1000) / elapsed);
                  const avgLatency = Number((perfLatencySumRef.current / perfFrameCountRef.current).toFixed(1));
                  setPerfMetrics({ fps, latencyMs: avgLatency });
                  perfWindowStartRef.current = frameEnd;
                  perfFrameCountRef.current = 0;
                  perfLatencySumRef.current = 0;
                }
              }
            }
          }

          animFrameIdRef.current = requestAnimationFrame(detectFrame);
        };

        animFrameIdRef.current = requestAnimationFrame(detectFrame);
      } catch (err: unknown) {
        if (!isSubscribed) return;
        setIsLoading(false);
        console.error('Camera or HandLandmarker Initialization Error:', err);

        const errorObj = err as { name?: string; message?: string };
        if (errorObj.name === 'NotAllowedError' || errorObj.name === 'PermissionDeniedError') {
          setErrorType('permission-denied');
          setError('Camera access permission was denied. Please allow camera access in your browser to use gesture tracking.');
        } else if (
          errorObj.name === 'NotFoundError' ||
          errorObj.name === 'DevicesNotFoundError' ||
          errorObj.name === 'OverconstrainedError'
        ) {
          setErrorType('no-camera');
          setError('No camera device was found on your system. Please connect a webcam and try again.');
        } else {
          setErrorType('unknown');
          setError(errorObj.message || 'Failed to access camera stream or initialize gesture tracking.');
        }
      }
    }

    startCameraAndTracking();

    return () => {
      isSubscribed = false;
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      audioSynth.stopAll();
    };
  }, [
    settings.cameraDeviceId,
    retryCount,
    drawSkeleton,
    refreshDevices,
  ]);

  return {
    videoRef,
    canvasRef,
    isLoading,
    loadingStage,
    error,
    errorType,
    activeNotes,
    chordResult,
    activeGestureId,
    detectedHands,
    availableDevices,
    mappingConfig,
    settings,
    perfMetrics,
    updateMappingConfig,
    updateSettings,
    refreshDevices,
    retryConnection,
  };
}
