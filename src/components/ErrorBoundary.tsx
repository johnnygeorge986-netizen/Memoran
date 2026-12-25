import React from 'react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error?.message || 'Une erreur inattendue est survenue.' };
  }

  componentDidCatch(error: Error) {
    console.error('memorAn ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F7F3] dark:bg-[#0B141F] text-[#101D2C] dark:text-[#F4F2EC] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white dark:bg-[#132234] rounded-3xl p-8 shadow-sm border border-[#101D2C]/10 dark:border-white/10 text-center">
            <h1 className="font-display text-2xl font-semibold mb-3">Oups, une pause imprévue</h1>
            <p className="text-sm text-[#8C929B] mb-6 leading-relaxed">
              L’application a rencontré une difficulté technique. Vos données enregistrées restent intactes.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C] text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Recharger memorAn
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
