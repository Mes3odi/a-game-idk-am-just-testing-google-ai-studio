import { Component, ErrorInfo, ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('BreezeBox boundary caught:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      let friendly = 'Something went wrong while updating the screen.';
      if (this.state.message.includes('Missing or insufficient permissions')) {
        friendly = 'Account sync permission was denied. Please sign in again or continue as guest.';
      }
      return (
        <div className="min-h-screen breeze-canvas flex items-center justify-center p-6">
          <div className="porcelain-stage max-w-md w-full p-8 text-center">
            <h1 className="text-2xl font-bold text-slate-800 mb-3">Channel Interrupted</h1>
            <p className="text-sm text-slate-600 mb-6">{friendly}</p>
            <button
              type="button"
              onClick={this.handleReset}
              className="aero-btn-primary inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Return to Menu
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
