import * as React from 'react'
import TextareaAutosize from 'react-textarea-autosize'
import { cn } from '@/lib/Shared/utils'

function Textarea({ className, ...props }: React.ComponentProps<typeof TextareaAutosize>) {
  return (
    <TextareaAutosize
      data-slot='textarea'
      maxRows={6}
      {...props}
      disabled={props.disabled || props.readOnly}
      className={cn(
        'flex min-h-16 w-full rounded-md border border-field-border bg-field px-3 py-2 text-base text-foreground shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-sm dark:bg-field dark:aria-invalid:ring-destructive/40',
        className,
      )}
    />
  )
}

export { Textarea }
