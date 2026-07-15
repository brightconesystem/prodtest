import type { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: 'default' | 'low' | 'medium' | 'high' | 'success';
}

const toneClasses: Record<NonNullable<BadgeProps['tone']>, string> = {
  default: 'bg-muted text-muted-foreground',
  low: 'bg-secondary text-secondary-foreground',
  medium: 'bg-accent/15 text-foreground',
  high: 'bg-destructive/15 text-destructive',
  success: 'bg-primary/15 text-primary',
};

export function Badge({ className, tone = 'default', ...props }: BadgeProps) {
  return (
    <span
      className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium', toneClasses[tone], className)}
      {...props}
    />
  );
}
