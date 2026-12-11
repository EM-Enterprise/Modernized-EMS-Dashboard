import * as React from 'react'
import { Slot, Slottable } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { LoaderCircleIcon } from 'lucide-react'
import { cn } from '@/lib/Shared/utils'
import { RippleButton } from '@/src/components/shadcn/ripple-button'

const buttonStyles = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap outline-none select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 enabled:hover:cursor-pointer disabled:opacity-50 disabled:hover:cursor-not-allowed aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        primary: cn(
          'shadow-xs enabled:hover:ring-[1.5px]',
          'bg-neutral-500 text-white shadow-neutral-400 ring-neutral-600 enabled:hover:bg-neutral-500/80',
          'enabled:active:scale-[101%] enabled:active:bg-neutral-600/95!',
          'dark:bg-black dark:text-neutral-200 dark:shadow-neutral-800 dark:ring-neutral-600 dark:enabled:hover:bg-neutral-900 dark:enabled:active:bg-neutral-700!',
        ),
        outline:
          'bg-transparent text-secondary-foreground shadow-xs ring-1 ring-input-ring enabled:hover:bg-secondary/80 disabled:ring-neutral-300 dark:text-neutral-200 dark:ring-input-ring dark:enabled:hover:bg-neutral-700 dark:disabled:ring-neutral-500',
        secondary: 'bg-secondary text-secondary-foreground shadow-xs enabled:hover:bg-secondary/80',
        ghost:
          'enabled:hover:bg-neutral-400/30 enabled:hover:text-accent-foreground/60 enabled:active:ring-2 enabled:active:ring-accent dark:enabled:hover:bg-accent/60 dark:enabled:hover:text-accent-foreground/55 dark:enabled:active:bg-accent/90',
        link: 'text-primary underline-offset-4 enabled:hover:underline',
        base: cn(
          'border border-ring-subtle bg-neutral-100/80 dark:bg-neutral-700/40',
          'enabled:hover:border-ring enabled:hover:bg-neutral-50/80 enabled:active:border-ring-focus enabled:active:bg-neutral-200/90 dark:enabled:hover:bg-neutral-700/70 dark:enabled:active:bg-neutral-700/90',
        ),
        input: cn(
          'border border-input-ring bg-input',
          'enabled:focus-visible:border-ring-hover enabled:focus-visible:ring-[3px] enabled:focus-visible:ring-ring-hover/50',
          'enabled:hover:border-ring-hover dark:enabled:hover:border-ring-hover',
          'aria-invalid:border-destructive aria-invalid:ring-destructive/20 enabled:aria-invalid:hover:border-destructive dark:aria-invalid:ring-destructive/40',
        ),
      },
      intent: {
        default: '',
        destructive: '[--button-intent:var(--destructive)]',
        success: '[--button-intent:var(--success)]',
        warning: '[--button-intent:var(--warning)]',
      },
      size: {
        'default': 'h-9 px-4 py-2 has-[>svg]:px-3',
        'sm': 'h-8 gap-1.5 rounded-md px-3 has-[>svg]:px-2.5',
        'lg': 'h-10 rounded-md px-6 has-[>svg]:px-4',
        'icon': 'size-9',
        'icon-xs': "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        'icon-sm': 'size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg',
        'icon-lg': 'size-9',
      },
    },
    compoundVariants: [
      {
        intent: ['destructive', 'success', 'warning'],
        className:
          'text-(--button-intent) focus-visible:border-(--button-intent) focus-visible:ring-(--button-intent)/20 enabled:hover:text-(--button-intent) enabled:active:ring-(--button-intent) dark:text-(--button-intent) dark:focus-visible:ring-(--button-intent)/40 dark:enabled:hover:text-(--button-intent) dark:enabled:active:ring-(--button-intent)',
      },
      {
        variant: 'primary',
        intent: ['destructive', 'success', 'warning'],
        className:
          'bg-(--button-intent) text-white shadow-none ring-(--button-intent) enabled:hover:bg-(--button-intent)/80 enabled:hover:text-white enabled:active:bg-(--button-intent)/90! dark:bg-(--button-intent)/60 dark:text-white dark:ring-(--button-intent) dark:enabled:hover:bg-(--button-intent)/80 dark:enabled:hover:text-white dark:enabled:active:bg-(--button-intent)/90!',
      },
      {
        variant: ['ghost', 'outline', 'base', 'input'],
        intent: ['destructive', 'success', 'warning'],
        className:
          'bg-transparent enabled:hover:bg-(--button-intent)/10 enabled:active:bg-(--button-intent)/20 dark:bg-transparent dark:enabled:hover:bg-(--button-intent)/20 dark:enabled:active:bg-(--button-intent)/30',
      },
      {
        variant: 'outline',
        intent: ['destructive', 'success', 'warning'],
        className: 'ring-(--button-intent)/50 dark:ring-(--button-intent)/50',
      },
      {
        variant: ['base', 'input'],
        intent: ['destructive', 'success', 'warning'],
        className:
          'border-(--button-intent)/50 enabled:hover:border-(--button-intent) enabled:focus-visible:border-(--button-intent) enabled:focus-visible:ring-(--button-intent)/20 enabled:active:border-(--button-intent) dark:enabled:hover:border-(--button-intent)',
      },
      {
        variant: 'secondary',
        intent: ['destructive', 'success', 'warning'],
        className:
          'bg-(--button-intent)/10 enabled:hover:bg-(--button-intent)/20 enabled:active:bg-(--button-intent)/30 dark:bg-(--button-intent)/20 dark:enabled:hover:bg-(--button-intent)/30 dark:enabled:active:bg-(--button-intent)/40',
      },
    ],
    defaultVariants: {
      variant: 'primary',
      intent: 'default',
      size: 'default',
    },
  },
)

// Resolve conflicts after compound variants so intent styles override neutral states.
function buttonVariants(...args: Parameters<typeof buttonStyles>) {
  return cn(buttonStyles(...args))
}

export type SimpleButtonProps = Omit<React.ComponentProps<'button'>, 'onAnimationStart' | 'onDrag' | 'onDragEnd' | 'onDragStart' | 'style'> &
  VariantProps<typeof buttonVariants> & {
    isLoading?: boolean
    asChild?: boolean
  }

function Button({ className, variant, intent, size, isLoading, children, asChild, ...props }: SimpleButtonProps) {
  const LoadingIndicator = <LoaderCircleIcon className='size-4 animate-spin' />
  const Comp = asChild ? Slot : 'button'

  return (
    <Comp data-slot='button' className={cn(buttonVariants({ variant, intent, size, className }))} {...props}>
      {isLoading ? LoadingIndicator : null}
      <Slottable>{children}</Slottable>
    </Comp>
  )
}

export { Button as SimpleButton, RippleButton as Button, buttonVariants }
