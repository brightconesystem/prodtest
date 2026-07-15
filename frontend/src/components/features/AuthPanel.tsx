import { LoaderCircle, LockKeyhole, Mail, UserPlus } from 'lucide-react';
import type { FormEvent } from 'react';
import { Alert } from '../ui/Alert';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';

interface AuthPanelProps {
  mode: 'login' | 'register';
  email: string;
  password: string;
  error: string | null;
  loading: boolean;
  onChangeEmail: (value: string) => void;
  onChangePassword: (value: string) => void;
  onSubmit: () => void;
  onSwitchMode: (mode: 'login' | 'register') => void;
}

export function AuthPanel({
  mode,
  email,
  password,
  error,
  loading,
  onChangeEmail,
  onChangePassword,
  onSubmit,
  onSwitchMode,
}: AuthPanelProps) {
  const heading = mode === 'login' ? 'Sign in to your workspace' : 'Create your BrightCone account';
  const description =
    mode === 'login'
      ? 'Access your authenticated todo workspace to track, prioritize, and complete tasks.'
      : 'Register with your email and password, then start managing todos with secure bearer-token auth.';

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
      <section className="space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm text-primary">
          <UserPlus className="h-4 w-4" />
          Secure email and password authentication
        </div>
        <div className="space-y-4">
          <h2 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">{heading}</h2>
          <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">{description}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {['Create tasks', 'Search faster', 'Stay in sync'].map((item) => (
            <Card key={item} className="rounded-2xl border-border/70 p-4">
              <p className="text-sm font-medium">{item}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Enjoy responsive controls, priority filters, and polished loading states.
              </p>
            </Card>
          ))}
        </div>
      </section>

      <Card className="mx-auto w-full max-w-lg rounded-3xl border-border/70 p-6 sm:p-8">
        <div className="mb-6 space-y-2">
          <p className="text-sm font-medium text-primary">{mode === 'login' ? 'Welcome back' : 'Get started'}</p>
          <h3 className="text-2xl font-semibold">{mode === 'login' ? 'Login' : 'Register'}</h3>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit} aria-busy={loading}>
          <div className="space-y-2">
            <label htmlFor="auth-email" className="text-sm font-medium text-foreground">
              Email <span aria-hidden="true" className="text-primary">*</span>
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="auth-email"
                type="email"
                autoComplete="email"
                aria-required="true"
                placeholder="you@example.com"
                className="pl-10"
                value={email}
                onChange={(event) => onChangeEmail(event.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="auth-password" className="text-sm font-medium text-foreground">
              Password <span aria-hidden="true" className="text-primary">*</span>
            </label>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="auth-password"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                aria-required="true"
                className="pl-10"
                value={password}
                onChange={(event) => onChangePassword(event.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          {error ? <Alert tone="error">{error}</Alert> : null}

          <Button
            type="submit"
            className="w-full"
            disabled={loading || !email.trim() || !password.trim()}
            aria-disabled={loading || !email.trim() || !password.trim()}
            leftIcon={loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
          >
            {loading ? (mode === 'login' ? 'Signing in…' : 'Creating account…') : mode === 'login' ? 'Login' : 'Register'}
          </Button>

          <div className="flex flex-col gap-3 border-t border-divider pt-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>{mode === 'login' ? 'Need an account?' : 'Already have an account?'}</span>
            <Button variant="ghost" onClick={() => onSwitchMode(mode === 'login' ? 'register' : 'login')}>
              {mode === 'login' ? 'Switch to Register' : 'Switch to Login'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
