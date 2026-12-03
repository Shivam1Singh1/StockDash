import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled rendering error:', error, info.componentStack);
  }

  private handleReset = () => {
    this.setState({ error: null });
  };

  render() {
    const { error } = this.state;

    if (!error) return this.props.children;

    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="surface sheen w-full max-w-md rounded-lg p-8 text-center shadow-elevation">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/15">
            <AlertTriangle className="h-6 w-6 text-destructive" aria-hidden="true" />
          </div>
          <h1 className="mb-2 text-xl">Something went wrong</h1>
          <p className="mb-6 text-sm text-muted-foreground">
            The dashboard hit an unexpected error while rendering. You can try again
            without losing your session.
          </p>
          <p className="mb-6 break-words rounded-md bg-muted/60 px-3 py-2 text-left font-mono text-xs text-muted-foreground">
            {error.message || 'Unknown error'}
          </p>
          <Button onClick={this.handleReset} className="w-full gap-2">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      </div>
    );
  }
}
