import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Hunner Bakery failed to render', error, info);
  }

  reload = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('v', String(Date.now()));
    window.location.replace(url.toString());
  };

  reset = () => {
    try {
      Object.keys(window.localStorage)
        .filter((key) => key.startsWith('hunner.'))
        .forEach((key) => window.localStorage.removeItem(key));
    } catch {
      // A reload still gives the user another attempt if storage is unavailable.
    }
    window.location.reload();
  };

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="fatal-error" role="alert">
        <span className="fatal-mark">H</span>
        <span className="eyebrow">SOMETHING BURNED IN THE OVEN</span>
        <h1>This screen didn’t load properly.</h1>
        <p>
          Your saved demo data may be from an older version. Reload the latest build first — if the
          problem continues, reset the demo data and start fresh.
        </p>
        <div className="fatal-actions">
          <button className="button button-dark" onClick={this.reload}>Reload latest version</button>
          <button className="button button-light" onClick={this.reset}>Reset demo data</button>
        </div>
        <details>
          <summary>Technical details</summary>
          <pre>{String(this.state.error?.message || this.state.error)}</pre>
        </details>
      </div>
    );
  }
}
