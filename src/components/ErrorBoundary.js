// src/components/ErrorBoundary.js
'use client';

import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Globe Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center ">
          <div className="glass-card-enhanced max-w-md text-center">
            <span className="text-6xl mb-4 block">🌐</span>
            <h2 className="text-2xl font-bold text-red-400 mb-3">Globe Loading Error</h2>
            <p className="text-slate-400 mb-4">
              {this.state.error?.message || 'Failed to initialize the 3D globe'}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}