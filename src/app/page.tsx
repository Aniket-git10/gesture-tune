'use client';

import { useState, useSyncExternalStore } from 'react';
import { useHandTracking } from '@/hooks/useHandTracking';
import { CameraFeed } from '@/components/CameraFeed';
import { NoteDisplay } from '@/components/NoteDisplay';
import { MappingLegend } from '@/components/MappingLegend';
import { GestureCheatSheet } from '@/components/GestureCheatSheet';
import { SettingsPanel } from '@/components/SettingsPanel';
import { AudioControl } from '@/components/AudioControl';
import { CircularDialHUD } from '@/components/CircularDialHUD';
import { SitarBackground } from '@/components/SitarBackground';
import { ViolinBackground } from '@/components/ViolinBackground';
import { OnboardingOverlay } from '@/components/OnboardingOverlay';
import { AboutModal } from '@/components/AboutModal';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { getThemeConfig } from '@/lib/theme';
import { Music2, X, HelpCircle, Info, Activity } from 'lucide-react';

const ONBOARDING_KEY = 'chordture_onboarding_dismissed_v1';

const subscribeStorage = (cb: () => void) => {
  window.addEventListener('storage', cb);
  return () => window.removeEventListener('storage', cb);
};

function getOnboardingDismissedSnapshot(): boolean {
  try {
    return window.localStorage.getItem(ONBOARDING_KEY) === '1';
  } catch {
    return false;
  }
}

export default function Home() {
  return (
    <ErrorBoundary>
      <ChordtureStudio />
    </ErrorBoundary>
  );
}

function ChordtureStudio() {
  const {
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
    retryConnection,
  } = useHandTracking();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [manualOnboardingOpen, setManualOnboardingOpen] = useState(false);
  const [sessionDismissed, setSessionDismissed] = useState(false);
  const [narrowNoticeDismissed, setNarrowNoticeDismissed] = useState(false);

  // Returns true on SSR so onboarding doesn't flash before hydration; reads localStorage on client
  const storedDismissed = useSyncExternalStore(
    subscribeStorage,
    getOnboardingDismissedSnapshot,
    () => true
  );

  const isOnboardingOpen = manualOnboardingOpen || (!storedDismissed && !sessionDismissed);

  const handleDismissOnboarding = () => {
    setManualOnboardingOpen(false);
    setSessionDismissed(true);
    try {
      window.localStorage.setItem(ONBOARDING_KEY, '1');
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  };

  const theme = getThemeConfig(settings.instrumentId);
  const isSitar = settings.instrumentId === 'sitar';
  const isViolin = settings.instrumentId === 'violin';
  const isCircular = settings.inputMode === 'circular-keyboard';

  return (
    <div
      className="h-dvh w-full overflow-hidden flex items-center justify-center p-2 sm:p-3 lg:p-4"
      style={{
        background: 'var(--app-backdrop)',
        color: 'var(--text-primary)',
      }}
    >
      {/* Background instrument layers (subtle, non-interfering) */}
      <SitarBackground active={isSitar} activeNotesCount={activeNotes.length} />
      <ViolinBackground active={isViolin} />

      {/* ── Native macOS Creative Studio Window Shell ── */}
      <div className="macos-window w-full max-w-[1600px] h-full min-h-0 flex flex-col relative z-10">
        {/* ── 1. Flexible Header & Toolbar ── */}
        <header
          className="shrink-0 flex items-center justify-between gap-2 flex-wrap px-4 py-2"
          style={{
            minHeight: '54px',
            borderBottom: '1px solid var(--separator)',
            background: 'var(--window-bg)',
          }}
        >
          {/* Left: Window Chrome & App Identity */}
          <div className="flex items-center gap-3 select-none min-w-0">
            {/* macOS Traffic Lights */}
            <div className="hidden sm:flex items-center gap-2 shrink-0" aria-hidden="true">
              <span
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  background: 'var(--traffic-close)',
                  display: 'inline-block',
                }}
              />
              <span
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  background: 'var(--traffic-minimize)',
                  display: 'inline-block',
                }}
              />
              <span
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  background: 'var(--traffic-maximize)',
                  display: 'inline-block',
                }}
              />
            </div>

            <div className="hidden sm:block shrink-0" style={{ width: '1px', height: '20px', background: 'var(--separator)' }} />

            {/* App Brand, Tagline & Instrument Badge */}
            <div className="flex items-center gap-2.5 min-w-0">
              <Music2 style={{ width: '16px', height: '16px', color: 'var(--text-primary)', flexShrink: 0 }} aria-hidden="true" />
              <div className="flex flex-col leading-tight min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    style={{
                      fontSize: '14.5px',
                      fontWeight: 650,
                      letterSpacing: '-0.015em',
                      color: 'var(--text-primary)',
                    }}
                  >
                    Chordture
                  </span>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 500,
                      color: 'var(--text-secondary)',
                      background: 'var(--surface-inset)',
                      padding: '1px 7px',
                      borderRadius: '6px',
                    }}
                  >
                    {theme.name}
                  </span>
                </div>
                <span
                  className="hidden md:block truncate"
                  style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}
                >
                  Play music with your hands
                </span>
              </div>
            </div>
          </div>

          {/* Right: Toolbar Controls + Utility Links */}
          <div className="flex items-center gap-1.5 flex-wrap max-w-full">
            <AudioControl
              settings={settings}
              mappingConfig={mappingConfig}
              onUpdateSettings={updateSettings}
              onUpdateMapping={updateMappingConfig}
              onOpenSettings={() => setIsSettingsOpen(true)}
            />

            <a
              href="https://github.com/Aniket-git10/gesture-tune"
              target="_blank"
              rel="noopener noreferrer"
              className="mac-btn"
              title="View source on GitHub"
              aria-label="View Gesture Tune on GitHub"
              style={{ textDecoration: 'none' }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2.17c-3.2.7-3.87-1.35-3.87-1.35-.52-1.33-1.28-1.68-1.28-1.68-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.7 5.38-5.27 5.66.42.36.79 1.07.79 2.16v3.2c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
              </svg>
              <span>GitHub</span>
            </a>

            <button
              type="button"
              onClick={() => setManualOnboardingOpen(true)}
              className="mac-btn"
              title="Quick Start Guide"
              aria-label="Open Quick Start Guide"
              style={{ padding: '0 9px' }}
            >
              <HelpCircle style={{ width: '13px', height: '13px' }} />
            </button>

            <button
              type="button"
              onClick={() => setIsAboutOpen(true)}
              className="mac-btn"
              title="About & Third-Party Credits"
              aria-label="Open About and Third-Party Credits"
              style={{ padding: '0 9px' }}
            >
              <Info style={{ width: '13px', height: '13px' }} />
            </button>
          </div>
        </header>

        {/* Friendly stacked-mode notice on narrow screens (< 900px) */}
        {!narrowNoticeDismissed && (
          <div
            className="min-[900px]:hidden shrink-0 flex items-center justify-between gap-2 px-4 py-1.5 text-[11.5px]"
            style={{
              background: 'var(--apple-amber-bg)',
              color: 'var(--text-primary)',
              borderBottom: '1px solid var(--separator-subtle)',
            }}
          >
            <span>
              Compact stacked view active — for side-by-side studio layout, use a window at least 900px wide.
            </span>
            <button
              type="button"
              onClick={() => setNarrowNoticeDismissed(true)}
              aria-label="Dismiss compact layout notice"
              className="p-0.5 rounded hover:bg-black/5 shrink-0"
            >
              <X style={{ width: '13px', height: '13px' }} />
            </button>
          </div>
        )}

        {/* ── 2. MAIN APPLICATION WORKSPACE ── */}
        <main className="flex-1 min-h-0 grid grid-cols-1 grid-rows-[minmax(180px,46%)_minmax(0,1fr)] min-[900px]:grid-rows-1 min-[900px]:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_350px] overflow-hidden">
          {/* Left: Studio Camera Workspace Canvas */}
          <div
            className="min-w-0 min-h-0 p-2.5 sm:p-4 flex items-center justify-center overflow-hidden"
            style={{ background: '#f8f8fa' }}
          >
            <div className="w-full h-full min-h-0 flex items-center justify-center">
              <CameraFeed
                videoRef={videoRef}
                canvasRef={canvasRef}
                isLoading={isLoading}
                loadingStage={loadingStage}
                error={error}
                errorType={errorType}
                mirrorVideo={settings.mirrorVideo}
                detectedHands={detectedHands}
                chordResult={chordResult}
                instrumentId={settings.instrumentId}
                inputMode={settings.inputMode}
                activeNote={activeNotes[0]?.note}
                showPerfHud={settings.showPerfHud}
                perfMetrics={perfMetrics}
                onRetry={retryConnection}
              />
            </div>
          </div>

          {/* Right: Scrollable Studio Inspector Sidebar */}
          <aside
            className="min-w-0 min-h-0 overflow-y-auto border-t min-[900px]:border-t-0 min-[900px]:border-l p-3.5 sm:p-4 flex flex-col gap-3.5"
            style={{
              borderColor: 'var(--separator)',
              background: 'var(--sidebar-bg)',
            }}
          >
            {/* Active Notes */}
            <NoteDisplay
              activeNotes={activeNotes}
              instrumentId={settings.instrumentId}
            />

            <div className="shrink-0" style={{ height: '1px', background: 'var(--separator-subtle)' }} />

            {/* Finger Mapping / Chords / Dial Guide */}
            <MappingLegend
              mappingConfig={mappingConfig}
              detectedHands={detectedHands}
              inputMode={settings.inputMode}
              activeGestureId={activeGestureId}
              capoFret={settings.capoFret}
              instrumentId={settings.instrumentId}
            />

            {/* Circular Dial HUD in sidebar if in circular-keyboard mode */}
            {isCircular && (
              <>
                <div className="shrink-0" style={{ height: '1px', background: 'var(--separator-subtle)' }} />
                <CircularDialHUD
                  activeNote={activeNotes[0]?.note}
                  detectedHands={detectedHands}
                  mirrorVideo={settings.mirrorVideo}
                  instrumentId={settings.instrumentId}
                />
              </>
            )}

            <div className="shrink-0" style={{ height: '1px', background: 'var(--separator-subtle)' }} />

            {/* Collapsible Gesture Cheat Sheet */}
            <GestureCheatSheet currentMode={settings.inputMode} />
          </aside>
        </main>

        {/* ── 3. Integrated Status Bar ── */}
        <footer
          className="shrink-0 flex items-center justify-between gap-2 flex-wrap px-4 py-1.5"
          style={{
            minHeight: '34px',
            fontSize: '11px',
            color: 'var(--text-secondary)',
            borderTop: '1px solid var(--separator)',
            background: 'var(--window-bg)',
          }}
        >
          {/* Tracking state */}
          <div className="flex items-center gap-2">
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: detectedHands.length > 0 ? 'var(--apple-green)' : 'var(--apple-amber)',
                boxShadow: detectedHands.length > 0 ? '0 0 6px var(--apple-green-glow)' : 'none',
                display: 'inline-block',
                flexShrink: 0,
              }}
              className={detectedHands.length === 0 ? 'animate-blink' : ''}
            />
            <span style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>
              {detectedHands.length > 0
                ? `Tracking Active (${detectedHands.length} hand${detectedHands.length > 1 ? 's' : ''})`
                : 'Tracking Ready (Scanning)'}
            </span>
            <span style={{ color: 'var(--separator)' }}>•</span>
            <span>MediaPipe Vision WASM</span>
          </div>

          {/* Landmark info, Perf HUD toggle & Credits trigger */}
          <div className="flex items-center gap-3">
            <span>21 Landmarks / hand</span>
            <span style={{ color: 'var(--separator)' }}>•</span>
            <button
              type="button"
              onClick={() => updateSettings({ showPerfHud: !settings.showPerfHud })}
              aria-pressed={settings.showPerfHud}
              aria-label="Toggle Performance HUD"
              className="inline-flex items-center gap-1 cursor-pointer bg-transparent border-0 p-0 text-[11px] hover:opacity-80"
              style={{
                color: settings.showPerfHud ? '#15803d' : 'var(--text-secondary)',
                fontWeight: settings.showPerfHud ? 600 : 400,
              }}
            >
              <Activity style={{ width: '11px', height: '11px' }} />
              <span>Perf HUD{settings.showPerfHud ? `: ${perfMetrics.fps} fps` : ''}</span>
            </button>
            <span style={{ color: 'var(--separator)' }}>•</span>
            <button
              type="button"
              onClick={() => setIsAboutOpen(true)}
              className="underline hover:opacity-80 cursor-pointer bg-transparent border-0 p-0 text-[11px]"
              style={{ color: 'var(--text-secondary)' }}
            >
              Credits &amp; Licenses
            </button>
          </div>
        </footer>
      </div>

      {/* Settings Modal Sheet */}
      <SettingsPanel
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        mappingConfig={mappingConfig}
        settings={settings}
        availableDevices={availableDevices}
        onUpdateMapping={updateMappingConfig}
        onUpdateSettings={updateSettings}
      />

      {/* First-Run Onboarding Modal */}
      <OnboardingOverlay
        isOpen={isOnboardingOpen}
        onDismiss={handleDismissOnboarding}
      />

      {/* About & Credits Modal */}
      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
      />
    </div>
  );
}
