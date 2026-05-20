import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'react'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'destructive' | 'outline'
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
        {
          'bg-primary/10 text-primary ring-primary/20': variant === 'default',
          'bg-emerald-400/10 text-emerald-400 ring-emerald-400/20': variant === 'success',
          'bg-amber-400/10 text-amber-400 ring-amber-400/20': variant === 'warning',
          'bg-destructive/10 text-destructive ring-destructive/20': variant === 'destructive',
          'bg-transparent text-muted-foreground ring-border': variant === 'outline',
        },
        className
      )}
      {...props}
    />
  )
}
