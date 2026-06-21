import { Component, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <div className="m-6 rounded-lg border border-red-300 bg-red-50 p-5 text-red-900">Something went wrong. Refresh and try again.</div>;
    return this.props.children;
  }
}
