'use client';

import { useState, useRef, useEffect, useCallback, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check, Sliders, Hand, Disc, Music, Lock } from 'lucide-react';
import { InputModeId } from '@/types';
import { INPUT_MODES } from '@/lib/inputModes/registry';

const emptySubscribe = () => () => {};

interface InputModeSelectorProps {
  currentMode: InputModeId;
  onSelectMode: (modeId: InputModeId) => void;
}

interface MenuPosition {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
}

export function InputModeSelector({ currentMode, onSelectMode }: InputModeSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<MenuPosition>({
    top: 0,
    left: 8,
    width: 280,
    maxHeight: 360,
  });
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const activeModeDef = INPUT_MODES.find((m) => m.id === currentMode) || INPUT_MODES[0];

  const updatePosition = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 8;
    const gap = 6;
    const width = Math.min(310, vw - margin * 2);

    // Align right edge to button right edge, then clamp within [margin, vw - width - margin]
    const idealLeft = rect.right - width;
    const left = Math.max(margin, Math.min(idealLeft, vw - width - margin));

    const spaceBelow = vh - rect.bottom - gap - margin;
    const spaceAbove = rect.top - gap - margin;
    const estimatedHeight = Math.min(360, INPUT_MODES.length * 56 + 44);

    let top = rect.bottom + gap;
    let maxHeight = Math.max(160, spaceBelow);

    if (spaceBelow < Math.min(estimatedHeight, 240) && spaceAbove > spaceBelow) {
      maxHeight = Math.max(160, spaceAbove);
      const renderedHeight = Math.min(estimatedHeight, maxHeight);
      top = Math.max(margin, rect.top - gap - renderedHeight);
    }

    setMenuPos({ top, left, width, maxHeight });
  }, []);

  const handleToggle = () => {
    if (!isOpen) {
      updatePosition();
    }
    setIsOpen((prev) => !prev);
  };

  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        buttonRef.current &&
        !buttonRef.current.contains(target) &&
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    function handleScrollOrResize() {
      updatePosition();
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [isOpen, updatePosition]);

  // Focus first available option when opening
  useEffect(() => {
    if (!isOpen || !menuRef.current) return;
    const selectedBtn = menuRef.current.querySelector<HTMLButtonElement>('[aria-selected="true"]:not(:disabled)');
    const firstBtn = menuRef.current.querySelector<HTMLButtonElement>('button:not(:disabled)');
    (selectedBtn || firstBtn)?.focus();
  }, [isOpen]);

  const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!menuRef.current) return;
    const options = Array.from(menuRef.current.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
    if (options.length === 0) return;
    const idx = options.indexOf(document.activeElement as HTMLButtonElement);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      options[(idx + 1) % options.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      options[(idx - 1 + options.length) % options.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      options[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      options[options.length - 1]?.focus();
    }
  };

  const getIcon = (iconName: string) => {
    const style = { width: '13px', height: '13px', color: 'var(--text-secondary)', flexShrink: 0 };
    switch (iconName) {
      case 'Hand':
        return <Hand style={style} />;
      case 'Sliders':
        return <Sliders style={style} />;
      case 'Disc':
        return <Disc style={style} />;
      case 'Music':
        return <Music style={style} />;
      default:
        return <Hand style={style} />;
    }
  };

  return (
    <div style={{ position: 'relative', display: 'inline-block', maxWidth: '100%' }}>
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        className="mac-btn"
        title="Select Input Mode"
        aria-label={`Input mode: ${activeModeDef.name}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        {getIcon(activeModeDef.iconName)}
        <span className="truncate max-w-[140px] sm:max-w-none" style={{ fontWeight: 500 }}>
          {activeModeDef.name}
        </span>
        <ChevronDown
          style={{
            width: '11px',
            height: '11px',
            color: 'var(--text-tertiary)',
            transform: isOpen ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.15s ease',
            flexShrink: 0,
          }}
        />
      </button>

      {isOpen &&
        mounted &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label="Input Modes"
            onKeyDown={handleMenuKeyDown}
            style={{
              position: 'fixed',
              top: `${menuPos.top}px`,
              left: `${menuPos.left}px`,
              width: `${menuPos.width}px`,
              maxHeight: `${menuPos.maxHeight}px`,
              overflowY: 'auto',
              background: '#ffffff',
              border: '1px solid rgba(0, 0, 0, 0.08)',
              borderRadius: '12px',
              boxShadow: '0 16px 40px rgba(0, 0, 0, 0.14), 0 2px 8px rgba(0, 0, 0, 0.05)',
              zIndex: 9999,
              padding: '5px',
            }}
            className="animate-fade-up"
          >
            <div
              style={{
                padding: '6px 9px 4px',
                borderBottom: '1px solid var(--separator-subtle)',
                marginBottom: '3px',
              }}
            >
              <span className="mac-section-title">Input Mode</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {INPUT_MODES.map((mode) => {
                const isSelected = mode.id === currentMode;
                const isDisabled = !mode.isAvailable;

                return (
                  <button
                    key={mode.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={isDisabled}
                    onClick={() => {
                      if (!isDisabled) {
                        onSelectMode(mode.id);
                        setIsOpen(false);
                        buttonRef.current?.focus();
                      }
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      padding: '7px 9px',
                      borderRadius: '8px',
                      background: isSelected ? 'var(--surface-inset)' : 'transparent',
                      border: 'none',
                      textAlign: 'left',
                      cursor: isDisabled ? 'not-allowed' : 'pointer',
                      opacity: isDisabled ? 0.45 : 1,
                      transition: 'background 0.1s ease',
                    }}
                    onMouseEnter={(e) => {
                      if (!isDisabled && !isSelected) {
                        e.currentTarget.style.background = 'var(--surface-hover)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isDisabled && !isSelected) {
                        e.currentTarget.style.background = 'transparent';
                      }
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                      {getIcon(mode.iconName)}
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                          <span
                            style={{
                              fontSize: '12.5px',
                              fontWeight: isSelected ? 600 : 500,
                              color: 'var(--text-primary)',
                            }}
                          >
                            {mode.name}
                          </span>
                          {mode.badge && (
                            <span
                              style={{
                                fontSize: '9.5px',
                                fontWeight: 600,
                                color: isDisabled ? 'var(--text-secondary)' : '#15803d',
                                background: isDisabled ? 'var(--surface-inset)' : 'var(--apple-green-bg)',
                                padding: '1px 5px',
                                borderRadius: '4px',
                              }}
                            >
                              {mode.badge}
                            </span>
                          )}
                        </div>
                        <p
                          style={{
                            fontSize: '11px',
                            color: 'var(--text-secondary)',
                            margin: '1px 0 0 0',
                            lineHeight: 1.3,
                          }}
                        >
                          {mode.description}
                        </p>
                      </div>
                    </div>

                    {isSelected && (
                      <Check style={{ width: '13px', height: '13px', color: '#15803d', flexShrink: 0 }} />
                    )}
                    {isDisabled && (
                      <Lock style={{ width: '12px', height: '12px', color: 'var(--text-tertiary)', flexShrink: 0 }} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
