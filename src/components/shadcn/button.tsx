import * as React from 'react'
import { Slot, Slottable } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { LoaderCircleIcon } from 'lucide-react'
import { cn } from '@/lib/Shared/utils'
import { RippleButton } from '@/src/components/shadcn/ripple-button'

const outlineButtonStyles = 'border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50'

// Retain dark utility precedence for consumers with light-only class overrides.
const secondaryButtonStyles =
  'border enabled:cursor-pointer border-button-secondary-border bg-button-secondary text-foreground shadow-xs hover:bg-button-secondary-hover hover:text-accent-foreground dark:border-button-secondary-border dark:bg-button-secondary dark:hover:bg-button-secondary-hover'

const buttonStyles = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive: 'bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:bg-destructive/60 dark:focus-visible:ring-destructive/40',
        outline: outlineButtonStyles,
        secondary: secondaryButtonStyles,
        ghost: 'hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50',
        link: 'text-primary underline-offset-4 hover:underline',

        // Compatibility aliases retain the existing application API.
        primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
        base: outlineButtonStyles,
        input: outlineButtonStyles,
      },
      intent: {
        default: '',
        destructive: '[--button-intent-foreground:white] [--button-intent:var(--destructive)]',
        success: '[--button-intent-foreground:var(--success-foreground)] [--button-intent:var(--success)]',
        warning: '[--button-intent-foreground:var(--warning-foreground)] [--button-intent:var(--warning)]',
      },
      size: {
        'default': 'h-9 px-4 py-2 has-[>svg]:px-3',
        'xs': "h-6 gap-1 rounded-md px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        'sm': 'h-8 gap-1.5 rounded-md px-3 has-[>svg]:px-2.5',
        'lg': 'h-10 rounded-md px-6 has-[>svg]:px-4',
        'icon': 'size-9',
        'icon-xs': "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
        'icon-sm': 'size-8',
        'icon-lg': 'size-10',
      },
    },
    compoundVariants: [
      {
        intent: ['destructive', 'success', 'warning'],
        className: 'text-(--button-intent) hover:text-(--button-intent) focus-visible:border-(--button-intent) focus-visible:ring-(--button-intent)/20 dark:focus-visible:ring-(--button-intent)/40',
      },
      {
        variant: ['default', 'primary', 'destructive'],
        intent: ['destructive', 'success', 'warning'],
        className: 'bg-(--button-intent) text-(--button-intent-foreground) hover:bg-(--button-intent)/90 hover:text-(--button-intent-foreground) dark:bg-(--button-intent)/60',
      },
      {
        variant: ['default', 'primary', 'destructive'],
        intent: ['success', 'warning'],
        className: 'dark:bg-(--button-intent)',
      },
      {
        variant: ['ghost', 'outline', 'base', 'input'],
        intent: ['destructive', 'success', 'warning'],
        className: 'bg-transparent hover:bg-(--button-intent)/10 dark:bg-transparent dark:hover:bg-(--button-intent)/20',
      },
      {
        variant: ['outline', 'base', 'input', 'secondary'],
        intent: ['destructive', 'success', 'warning'],
        className: 'border-(--button-intent)/50 dark:border-(--button-intent)/50',
      },
      {
        variant: 'secondary',
        intent: ['destructive', 'success', 'warning'],
        className: 'bg-(--button-intent)/10 hover:bg-(--button-intent)/20 dark:bg-(--button-intent)/20 dark:hover:bg-(--button-intent)/30',
      },
    ],
    defaultVariants: { variant: 'default', intent: 'default', size: 'default' },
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

function Button({ className, variant = 'default', intent, size = 'default', isLoading, children, asChild, ...props }: SimpleButtonProps) {
  const LoadingIndicator = <LoaderCircleIcon className='size-4 animate-spin' />
  const Comp = asChild ? Slot : 'button'

  return (
    <Comp data-slot='button' data-variant={variant} data-size={size} className={cn(buttonVariants({ variant, intent, size, className }))} {...props}>
      {isLoading ? LoadingIndicator : null}
      <Slottable>{children}</Slottable>
    </Comp>
  )
}

export { Button as SimpleButton, RippleButton as Button, buttonVariants }
