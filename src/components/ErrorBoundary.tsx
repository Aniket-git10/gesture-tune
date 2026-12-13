'use client';

import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred in the studio.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Chordture ErrorBoundary caught an error:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="h-dvh w-full flex items-center justify-center p-4"
          style={{ background: 'var(--app-backdrop)', color: 'var(--text-primary)' }}
        >
          <div
            className="macos-window max-w-md w-full p-6 flex flex-col items-center text-center gap-3"
          >
            <AlertTriangle style={{ width: '28px', height: '28px', color: 'var(--apple-amber)' }} />
            <h1 style={{ fontSize: '16px', fontWeight: 700, margin: 0 }}>
              Something went wrong
            </h1>
            <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
              {this.state.message}
            </p>
            <div className="flex items-center gap-2 mt-2">
              <button type="button" onClick={this.handleReset} className="mac-btn">
                <RefreshCw style={{ width: '13px', height: '13px' }} />
                Try Again
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mac-primary-pill"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
