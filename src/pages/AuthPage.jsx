import { useState } from 'react';
import { LockKeyhole, Mail, UserRound, Zap } from 'lucide-react';

export default function AuthPage({ onLocalRegister, onLocalLogin }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (mode === 'register' && !form.name.trim()) return setError('Enter your name.');
    if (!form.email.trim() || !form.password) return setError('Enter your email and password.');
    setLoading(true);
    try {
      if (mode === 'register') await onLocalRegister(form);
      else await onLocalLogin(form);
    } catch (submitError) {
      setError(submitError.message || 'Could not complete that request.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-surface px-5 py-10 text-ink">
      <div className="w-full max-w-md animate-fade-in">
        <div className="flex items-center justify-center gap-2 mb-10">
          <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center shadow-soft">
            <Zap size={20} className="text-white" strokeWidth={2.5} />
          </div>
          <span className="font-display font-bold text-xl">TaskTrack</span>
        </div>

        <section className="bg-surface-raised border border-border rounded-card p-6 md:p-8 shadow-raised">
          <h1 className="font-display text-2xl font-bold tracking-tight">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
          <p className="text-sm text-ink-muted mt-2">{mode === 'login' ? 'Sign in to continue to your tasks.' : 'Set up your focused workspace in a moment.'}</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-6">
            {mode === 'register' && <label className="relative"><UserRound size={16} className="absolute left-3 top-3.5 text-ink-faint" /><input name="name" value={form.name} onChange={updateField} placeholder="Your name" className="focus-ring w-full bg-surface-sunken border border-border rounded-xl pl-10 pr-3 py-3 text-sm outline-none" /></label>}
            <label className="relative"><Mail size={16} className="absolute left-3 top-3.5 text-ink-faint" /><input name="email" type="email" value={form.email} onChange={updateField} placeholder="Email address" className="focus-ring w-full bg-surface-sunken border border-border rounded-xl pl-10 pr-3 py-3 text-sm outline-none" /></label>
            <label className="relative"><LockKeyhole size={16} className="absolute left-3 top-3.5 text-ink-faint" /><input name="password" type="password" value={form.password} onChange={updateField} placeholder="Password" className="focus-ring w-full bg-surface-sunken border border-border rounded-xl pl-10 pr-3 py-3 text-sm outline-none" /></label>
            {error && <p className="text-xs text-priority-high" role="alert">{error}</p>}
            <button disabled={loading} className="focus-ring w-full rounded-xl bg-accent text-white px-4 py-3 text-sm font-semibold hover:brightness-110 disabled:opacity-60 transition-all">{mode === 'login' ? 'Sign in' : 'Create account'}</button>
          </form>

          <p className="text-center text-sm text-ink-muted mt-6">
            {mode === 'login' ? 'New to TaskTrack?' : 'Already have an account?'}{' '}
            <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }} className="text-accent font-semibold hover:underline">{mode === 'login' ? 'Create an account' : 'Sign in'}</button>
          </p>
        </section>
      </div>
    </main>
  );
}