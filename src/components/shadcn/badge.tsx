import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/Shared/utils'

const badgeStyles = cva(
  cn(
    'inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3',
    'border-(--badge-border) bg-(--badge-background) text-(--badge-foreground) [a&]:hover:bg-(--badge-hover)',
  ),
  {
    variants: {
      variant: {
        neutral:
          '[--badge-background:var(--badge-neutral)] [--badge-border:var(--badge-neutral-border)] [--badge-foreground:var(--badge-neutral-foreground)] [--badge-hover:var(--badge-neutral-hover)]',
        blue: '[--badge-background:var(--badge-blue)] [--badge-border:var(--badge-blue-border)] [--badge-foreground:var(--badge-blue-foreground)] [--badge-hover:var(--badge-blue-hover)]',
        green: '[--badge-background:var(--badge-green)] [--badge-border:var(--badge-green-border)] [--badge-foreground:var(--badge-green-foreground)] [--badge-hover:var(--badge-green-hover)]',
        sky: '[--badge-background:var(--badge-sky)] [--badge-border:var(--badge-sky-border)] [--badge-foreground:var(--badge-sky-foreground)] [--badge-hover:var(--badge-sky-hover)]',
        purple: '[--badge-background:var(--badge-purple)] [--badge-border:var(--badge-purple-border)] [--badge-foreground:var(--badge-purple-foreground)] [--badge-hover:var(--badge-purple-hover)]',
        red: '[--badge-background:var(--badge-red)] [--badge-border:var(--badge-red-border)] [--badge-foreground:var(--badge-red-foreground)] [--badge-hover:var(--badge-red-hover)]',
        amber: '[--badge-background:var(--badge-amber)] [--badge-border:var(--badge-amber-border)] [--badge-foreground:var(--badge-amber-foreground)] [--badge-hover:var(--badge-amber-hover)]',
        cyan: '[--badge-background:var(--badge-cyan)] [--badge-border:var(--badge-cyan-border)] [--badge-foreground:var(--badge-cyan-foreground)] [--badge-hover:var(--badge-cyan-hover)]',
        orange: '[--badge-background:var(--badge-orange)] [--badge-border:var(--badge-orange-border)] [--badge-foreground:var(--badge-orange-foreground)] [--badge-hover:var(--badge-orange-hover)]',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
)

// Resolve border and caller class conflicts for direct variant consumers as well.
function badgeVariants(...args: Parameters<typeof badgeStyles>) {
  return cn(badgeStyles(...args))
}

type BadgeProps = React.ComponentProps<'span'> & Omit<VariantProps<typeof badgeVariants>, 'tone'> & { asChild?: boolean }

function Badge({ className, variant = 'neutral', asChild = false, ...props }: BadgeProps) {
  const Comp = asChild ? Slot : 'span'

  return <Comp data-slot='badge' data-variant={variant} className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants, type BadgeProps }
