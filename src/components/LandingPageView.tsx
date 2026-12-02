import React, { useState } from 'react';
import {
  Menu,
  CalendarCheck,
  BookOpen,
  MessageSquare,
  MapPin,
  ArrowRight,
} from 'lucide-react';
import logoUrl from '../assets/logo.png';

interface LandingPageViewProps {
  onLogin: (username: string, password: string) => Promise<void>;
  onOpenDrawer: () => void;
  onOpenEasyFind: () => void;
  onOpenLearning: () => void;
  onOpenAboutUs: () => void;
}

export const LandingPageView: React.FC<LandingPageViewProps> = ({
  onLogin,
  onOpenDrawer,
  onOpenEasyFind,
  onOpenLearning,
  onOpenAboutUs,
}) => {
  const [loginOpen, setLoginOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openLogin = () => {
    setLoginError('');
    setLoginOpen(true);
  };

  const submitLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError('');
    setIsSubmitting(true);
    try {
      await onLogin(username, password);
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : 'Unable to sign in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col px-4 sm:px-8 text-slate-100">
      <header className="relative z-10 -mx-4 bg-gradient-to-b from-black/55 via-black/25 to-transparent px-4 py-3 sm:-mx-8 sm:px-8">
        <div className="flex w-full max-w-6xl items-center justify-between mx-auto">
          <div className="flex items-center gap-2">
            <div className="h-14 w-14 rounded-lg p-1">
              <img
                src={logoUrl}
                alt="mateEngr."
                draggable={false}
                className="h-full w-full object-contain"
              />
            </div>
          </div>

          <button
            onClick={onOpenDrawer}
            className="rounded-lg p-2.5 text-black transition-colors hover:bg-black/10"
            aria-label="Navigation Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto py-12 sm:py-16 lg:py-20">
        <section className="max-w-3xl rounded-2xl border border-white/10 bg-black/80 p-6 sm:p-8">
          <div className="space-y-6">
            <div className="space-y-4">
              <h1 className="max-w-3xl text-4xl sm:text-5xl lg:text-6xl font-medium text-white leading-[1.05]">
                College app for students and teachers
              </h1>
              <p className="max-w-xl text-base sm:text-lg text-slate-300 leading-relaxed">
                My app helps students view attendance history, study materials, and holiday
                information. Teacher tools for recording attendance and posting notices are not
                available in this version yet.
              </p>
            </div>

            <button
              onClick={openLogin}
              className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-blue-500 bg-blue-500 px-5 text-sm font-medium text-black transition-colors hover:bg-blue-400"
            >
              <span>Sign in</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </section>

        <section aria-label="App features" className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <button
            onClick={openLogin}
            className="min-h-28 rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-left transition-colors hover:bg-slate-900"
          >
            <CalendarCheck className="mb-3 h-4 w-4 text-slate-400" />
            <span className="block text-sm font-medium text-white">Attendance history</span>
            <span className="mt-1 block text-xs text-slate-400">Review recorded attendance</span>
          </button>

          <button
            onClick={openLogin}
            className="min-h-28 rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-left transition-colors hover:bg-slate-900"
          >
            <BookOpen className="mb-3 h-4 w-4 text-slate-400" />
            <span className="block text-sm font-medium text-white">Study materials</span>
            <span className="mt-1 block text-xs text-slate-400">Notes, PDFs, and course files</span>
          </button>

          <button
            onClick={openLogin}
            className="min-h-28 rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-left transition-colors hover:bg-slate-900"
          >
            <MessageSquare className="mb-3 h-4 w-4 text-slate-400" />
            <span className="block text-sm font-medium text-white">Community chat</span>
            <span className="mt-1 block text-xs text-slate-400">
              Messages are removed after 24 hours
            </span>
          </button>

          <button
            onClick={onOpenEasyFind}
            className="min-h-28 rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-left transition-colors hover:bg-slate-900"
          >
            <MapPin className="mb-3 h-4 w-4 text-slate-400" />
            <span className="block text-sm font-medium text-white">Campus directory</span>
            <span className="mt-1 block text-xs text-slate-400">Find rooms, labs, and facilities</span>
          </button>
        </section>
      </main>

      {loginOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-login-title"
            className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 id="student-login-title" className="text-xl font-bold text-white">
                Student sign in
              </h2>
              <button
                type="button"
                onClick={() => setLoginOpen(false)}
                className="rounded-lg px-3 py-1 text-sm text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                Close
              </button>
            </div>
            <form onSubmit={submitLogin} className="space-y-4">
              <label className="block space-y-1.5 text-sm text-slate-300">
                University roll number
                <input
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-blue-500"
                />
              </label>
              <label className="block space-y-1.5 text-sm text-slate-300">
                Password
                <input
                  required
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-blue-500"
                />
              </label>
              
              {loginError && (
                <p role="alert" className="text-sm text-rose-400">
                  {loginError}
                </p>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-lg border border-blue-500 bg-blue-500 px-4 py-2.5 font-semibold text-black transition-colors hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? 'Signing in…' : 'Sign in'}
              </button>
            </form>
          </section>
        </div>
      )}

      {/* Footer */}
      <footer className="max-w-6xl mx-auto w-full rounded-t-xl border-t border-slate-800 bg-black/80 px-4 py-4 text-center text-xs text-slate-300 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div>mateEngr. · College app</div>
        <div className="flex items-center gap-4 text-slate-400">
          <button onClick={onOpenEasyFind} className="hover:text-white">easyFind</button>
          <button onClick={onOpenLearning} className="hover:text-white">Learning</button>
          <button onClick={onOpenAboutUs} className="hover:text-white">about us</button>
        </div>
      </footer>
    </div>
  );
};
