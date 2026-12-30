import { Component } from 'react';

export class ErrorBoundary extends Component {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <main className="crashed" role="alert">
        <h2>Something went wrong</h2>
        <p>Please reload the page.</p>
        <a className="export" href="/">Reload</a>
      </main>
    );
  }
}
