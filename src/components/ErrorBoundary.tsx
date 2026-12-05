import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let parsedMessage = error.message || 'An unexpected application error occurred.';
    try {
      const parsed = JSON.parse(parsedMessage);
      if (parsed?.error) {
        parsedMessage = `Data access error (${parsed.operationType || 'operation'}): ${parsed.error}`;
      }
    } catch {
      // plain text error message
    }
    return { hasError: true, message: parsedMessage };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('AUC One ErrorBoundary caught:', error, info.componentStack);
  }

  handleRecover = () => {
    this.setState({ hasError: false, message: '' });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-12 max-w-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <div>
              <h2 className="font-serif text-xl text-[var(--text-primary)]">
                Unable to render this view
              </h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                {this.state.message}
              </p>
              <button
                type="button"
                onClick={this.handleRecover}
                className="ds-control mt-5 inline-flex items-center gap-2 bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Return safely
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
