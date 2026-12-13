'use client';

import { useState } from 'react';
import { useHandTracking } from '@/hooks/useHandTracking';
import { CameraFeed } from '@/components/CameraFeed';
import { NoteDisplay } from '@/components/NoteDisplay';
import { MappingLegend } from '@/components/MappingLegend';
import { SettingsPanel } from '@/components/SettingsPanel';
import { AudioControl } from '@/components/AudioControl';
import { CircularDialHUD } from '@/components/CircularDialHUD';
import { SitarBackground } from '@/components/SitarBackground';
import { ViolinBackground } from '@/components/ViolinBackground';
import { getThemeConfig } from '@/lib/theme';
import { Music2, X } from 'lucide-react';

export default function Home() {
  const {
    videoRef,
    canvasRef,
    isLoading,
    error,
    activeNotes,
    chordResult,
    activeGestureId,
    detectedHands,
    availableDevices,
    mappingConfig,
    settings,
    updateMappingConfig,
    updateSettings,
    refreshDevices,
  } = useHandTracking();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [narrowNoticeDismissed, setNarrowNoticeDismissed] = useState(false);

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
            minHeight: '52px',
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

            <div className="hidden sm:block shrink-0" style={{ width: '1px', height: '18px', background: 'var(--separator)' }} />

            {/* App Brand & Instrument Badge */}
            <div className="flex items-center gap-2 min-w-0">
              <Music2 style={{ width: '16px', height: '16px', color: 'var(--text-primary)', flexShrink: 0 }} />
              <span
                style={{
                  fontSize: '14.5px',
                  fontWeight: 600,
                  letterSpacing: '-0.015em',
                  color: 'var(--text-primary)',
                }}
              >
                Chordture
              </span>
              <span
                style={{
                  fontSize: '11.5px',
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  background: 'var(--surface-inset)',
                  padding: '2px 8px',
                  borderRadius: '6px',
                }}
              >
                {theme.name}
              </span>
            </div>
          </div>

          {/* Right: Toolbar Controls */}
          <AudioControl
            settings={settings}
            mappingConfig={mappingConfig}
            onUpdateSettings={updateSettings}
            onUpdateMapping={updateMappingConfig}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />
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
                error={error}
                mirrorVideo={settings.mirrorVideo}
                detectedHands={detectedHands}
                chordResult={chordResult}
                instrumentId={settings.instrumentId}
                inputMode={settings.inputMode}
                activeNote={activeNotes[0]?.note}
                onRetry={refreshDevices}
              />
            </div>
          </div>

          {/* Right: Scrollable Studio Inspector Sidebar */}
          <aside
            className="min-w-0 min-h-0 overflow-y-auto border-t min-[900px]:border-t-0 min-[900px]:border-l p-3.5 sm:p-4 flex flex-col gap-4"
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

          {/* Landmark info */}
          <div className="flex items-center gap-3">
            <span>21 Landmarks / hand</span>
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
    </div>
  );
}
