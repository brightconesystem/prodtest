import type { ReactNode } from 'react';
import { CheckSquare, LogOut, MoonStar, SunMedium } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';

interface AppShellProps {
  children: ReactNode;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  isAuthenticated: boolean;
  onLogout: () => void;
}

export function AppShell({ children, theme, onToggleTheme, isAuthenticated, onLogout }: AppShellProps) {
  return (
    <div className="page-shell">
      <div className="hero-orb left-0 top-0 h-72 w-72 bg-primary/40" />
      <div className="hero-orb right-0 top-24 h-80 w-80 bg-cyan-400/30" />
      <header className="sticky top-0 z-20 border-b border-divider/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-glow">
              <CheckSquare className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-primary">BrightCone</p>
              <h1 className="text-lg font-semibold">Unified Todo Workspace</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              variant="outline"
              size="icon"
              onClick={onToggleTheme}
            >
              {theme === 'dark' ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" />}
            </Button>
            {isAuthenticated ? (
              <Button variant="ghost" onClick={onLogout} leftIcon={<LogOut className="h-4 w-4" />}>
                Logout
              </Button>
            ) : null}
          </div>
        </div>
      </header>
      <main className={cn('mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8')}>{children}</main>
    </div>
  );
}
