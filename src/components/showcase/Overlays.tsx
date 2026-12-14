'use client'

import { useState } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/src/components/shadcn/alert-dialog'
import { Button } from '@/src/components/shadcn/button'
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut } from '@/src/components/shadcn/command'
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/src/components/shadcn/drawer'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/src/components/shadcn/dropdown-menu'
import { Input } from '@/src/components/shadcn/input'
import { Label } from '@/src/components/shadcn/label'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/src/components/shadcn/tooltip'
import ConfirmationDialog from '@/src/components/Shared/ConfirmationDialog/ConfirmationDialog'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/src/components/Shared/Dialog'
import { Popover, PopoverContent, PopoverTrigger } from '@/src/components/Shared/Popover'
import SharedTooltip from '@/src/components/Shared/Tooltip'
import { Example, Stack } from './Example'

export function TooltipDemo() {
  return (
    <TooltipProvider>
      <Example title='Hover or focus each trigger'>
        {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
          <Tooltip key={side}>
            <TooltipTrigger asChild>
              <Button type='button' variant='outline'>
                {side}
              </Button>
            </TooltipTrigger>
            <TooltipContent side={side}>Helpful information on the {side}.</TooltipContent>
          </Tooltip>
        ))}
      </Example>
    </TooltipProvider>
  )
}

export function SharedTooltipDemo() {
  return (
    <TooltipProvider>
      <Example title='Variants and behavior'>
        {(['normal', 'warning', 'destructive'] as const).map((variant) => (
          <SharedTooltip key={variant} variant={variant} content={`${variant} tooltip content`}>
            <Button type='button' variant='outline'>
              {variant}
            </Button>
          </SharedTooltip>
        ))}
        <SharedTooltip content='Click again to unpin this tooltip.' pinnable>
          <Button type='button' variant='outline'>
            Pinnable
          </Button>
        </SharedTooltip>
        <SharedTooltip content='This should stay hidden.' disabled>
          <Button type='button' variant='outline'>
            Tooltip disabled
          </Button>
        </SharedTooltip>
      </Example>
    </TooltipProvider>
  )
}

export function PopoverDemo() {
  return (
    <Example title='Placements and interactive content'>
      {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
        <Popover key={side}>
          <PopoverTrigger asChild>
            <Button type='button' variant='outline'>
              {side}
            </Button>
          </PopoverTrigger>
          <PopoverContent side={side} align={side === 'bottom' ? 'start' : 'center'}>
            <div className='space-y-3'>
              <h3 className='font-semibold'>Display settings</h3>
              <Label htmlFor={`popover-${side}`}>Display name</Label>
              <Input id={`popover-${side}`} defaultValue='Alex Example' className='w-full' />
              <p className='text-sm text-muted-foreground'>Sample values stay on this page.</p>
            </div>
          </PopoverContent>
        </Popover>
      ))}
    </Example>
  )
}

export function DialogDemo() {
  return (
    <Example title='Dialog with local form content'>
      <Dialog>
        <DialogTrigger asChild>
          <Button type='button'>Open dialog</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit sample profile</DialogTitle>
            <DialogDescription>Inspect the overlay, focus, form fields and footer. No profile is saved.</DialogDescription>
          </DialogHeader>
          <Label htmlFor='dialog-name'>Name</Label>
          <Input id='dialog-name' defaultValue='Alex Example' />
          <DialogFooter>
            <DialogClose asChild>
              <Button type='button' variant='secondary'>
                Cancel
              </Button>
            </DialogClose>
            <DialogClose asChild>
              <Button type='button'>Done</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Example>
  )
}

export function AlertDialogDemo() {
  const [count, setCount] = useState(0)
  return (
    <Example title='Confirm and cancel'>
      <Stack>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button type='button' variant='destructive'>
              Open alert dialog
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Remove this sample item?</AlertDialogTitle>
              <AlertDialogDescription>This changes only the preview counter. No real item is removed.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => setCount((value) => value + 1)}>Confirm</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <p role='status'>Confirmed {count} times.</p>
      </Stack>
    </Example>
  )
}

export function ConfirmationDialogDemo() {
  const [count, setCount] = useState(0)
  return (
    <Example title='Application confirmation wrapper'>
      <Stack>
        <ConfirmationDialog title='Confirm sample action' body='This action only updates the counter below.' confirmAction={() => setCount((value) => value + 1)}>
          <Button type='button'>Open confirmation</Button>
        </ConfirmationDialog>
        <p role='status'>Confirmed {count} times.</p>
      </Stack>
    </Example>
  )
}

export function DrawerDemo() {
  return (
    <Example title='Four directions'>
      {(['bottom', 'top', 'left', 'right'] as const).map((direction) => (
        <Drawer key={direction} direction={direction}>
          <DrawerTrigger asChild>
            <Button type='button' variant='outline'>
              {direction}
            </Button>
          </DrawerTrigger>
          <DrawerContent>
            <div className='mx-auto w-full max-w-sm'>
              <DrawerHeader>
                <DrawerTitle>Sample {direction} drawer</DrawerTitle>
                <DrawerDescription>Inspect spacing, backdrop and dismissal.</DrawerDescription>
              </DrawerHeader>
              <div className='p-4'>
                <Label htmlFor={`drawer-${direction}`}>Sample note</Label>
                <Input id={`drawer-${direction}`} placeholder='Write a note…' className='mt-3 w-full' />
              </div>
              <DrawerFooter>
                <DrawerClose asChild>
                  <Button type='button'>Done</Button>
                </DrawerClose>
                <DrawerClose asChild>
                  <Button type='button' variant='secondary'>
                    Cancel
                  </Button>
                </DrawerClose>
              </DrawerFooter>
            </div>
          </DrawerContent>
        </Drawer>
      ))}
    </Example>
  )
}

export function DropdownMenuDemo() {
  const [checked, setChecked] = useState(true)
  const [density, setDensity] = useState('comfortable')
  const [lastAction, setLastAction] = useState('None')
  return (
    <Example title='Menu items, selection, nested menus and states'>
      <Stack>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type='button' variant='outline'>
              Open menu
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className='w-64'>
            <DropdownMenuLabel>Sample actions</DropdownMenuLabel>
            <DropdownMenuGroup>
              <DropdownMenuItem onSelect={() => setLastAction('Edit')}>
                Edit<DropdownMenuShortcut>⌘ E</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem disabled>Unavailable action</DropdownMenuItem>
              <DropdownMenuItem variant='destructive' onSelect={() => setLastAction('Delete preview')}>
                Delete preview
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem checked={checked} onCheckedChange={setChecked}>
              Show details
            </DropdownMenuCheckboxItem>
            <DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
              <DropdownMenuRadioItem value='comfortable'>Comfortable</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value='compact'>Compact</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Export</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem onSelect={() => setLastAction('CSV preview')}>CSV</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setLastAction('PDF preview')}>PDF</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuContent>
        </DropdownMenu>
        <p role='status'>
          Last action: {lastAction}. Details: {checked ? 'shown' : 'hidden'}. Density: {density}.
        </p>
      </Stack>
    </Example>
  )
}

function CommandItems({ onSelect }: { onSelect: (value: string) => void }) {
  return (
    <>
      <CommandInput placeholder='Search sample commands…' />
      <CommandList>
        <CommandEmpty>No matching commands.</CommandEmpty>
        <CommandGroup heading='Pages'>
          {['Dashboard', 'Customers', 'Settings'].map((value) => (
            <CommandItem key={value} onSelect={() => onSelect(value)}>
              {value}
              <CommandShortcut>↵</CommandShortcut>
            </CommandItem>
          ))}
          <CommandItem disabled>Unavailable page</CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading='Actions'>
          <CommandItem onSelect={() => onSelect('Create sample')}>Create sample</CommandItem>
        </CommandGroup>
      </CommandList>
    </>
  )
}

export function CommandDemo() {
  const [open, setOpen] = useState(false)
  const [selection, setSelection] = useState('None')
  return (
    <>
      <Example title='Inline search and empty results'>
        <Stack>
          <Command className='rounded-lg border border-border'>
            <CommandItems onSelect={setSelection} />
          </Command>
          <p role='status'>Selected: {selection}</p>
        </Stack>
      </Example>
      <Example title='Command dialog'>
        <Button type='button' onClick={() => setOpen(true)}>
          Open command dialog
        </Button>
        <CommandDialog open={open} onOpenChange={setOpen} title='Sample commands' description='Select a local sample action.'>
          <CommandItems
            onSelect={(value) => {
              setSelection(value)
              setOpen(false)
            }}
          />
        </CommandDialog>
      </Example>
    </>
  )
}
