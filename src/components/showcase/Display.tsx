'use client'

import { useState } from 'react'
import { CheckIcon, HouseIcon } from 'lucide-react'
import { Badge } from '@/src/components/shadcn/badge'
import { Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/src/components/shadcn/breadcrumb'
import { Button } from '@/src/components/shadcn/button'
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/src/components/shadcn/card'
import { Progress } from '@/src/components/shadcn/progress'
import { Separator } from '@/src/components/shadcn/separator'
import { Skeleton } from '@/src/components/shadcn/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/src/components/shadcn/tabs'
import SmoothPresenceTransition from '@/src/components/Shared/Animations/SmoothPresenceTransition'
import { GenericBreadcrumb } from '@/src/components/Shared/Breadcrumb/GenericBreadcrumb'
import SharedCard from '@/src/components/Shared/Card'
import ConditionalBreakpointRendering from '@/src/components/Shared/ConditionalBreakpointRendering'
import { CountdownTime } from '@/src/components/Shared/CountdownTime'
import { InitialsIcon } from '@/src/components/Shared/InitialsIcon'
import Line from '@/src/components/Shared/Line'
import { StopwatchTime } from '@/src/components/Shared/StopwatchTime'
import { Example, Stack } from './Example'

type BadgeVariant = NonNullable<Required<Parameters<typeof Badge>['0']['variant']>>
export function BadgeDemo() {
  return (
    <>
      {(['amber', 'blue', 'cyan', 'green', 'neutral', 'orange', 'purple', 'red', 'sky'] as BadgeVariant[]).map((variant) => (
        <Example key={variant} title={variant}>
          <Badge variant={variant}>Badge</Badge>
          <Badge variant={variant}>
            <CheckIcon />
            With icon
          </Badge>
          <Badge variant={variant} asChild>
            <a href='#linked-badge'>Linked badge</a>
          </Badge>
          <Badge variant={variant} aria-invalid>
            Invalid
          </Badge>
        </Example>
      ))}
    </>
  )
}

export function CardDemo() {
  return (
    <Example title='All card parts'>
      <Card className='w-full max-w-md'>
        <CardHeader>
          <CardTitle>Monthly overview</CardTitle>
          <CardDescription>A sample card with every composable part.</CardDescription>
          <CardAction>
            <Button type='button' variant='ghost' size='sm'>
              Details
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <p>42 sample items completed.</p>
          <Progress value={65} className='mt-4' />
        </CardContent>
        <CardFooter className='gap-3'>
          <Button type='button' variant='secondary'>
            Dismiss
          </Button>
          <Button type='button'>View report</Button>
        </CardFooter>
      </Card>
    </Example>
  )
}

export function SharedCardDemo() {
  return (
    <Example title='Static, interactive and polymorphic'>
      <Stack>
        <SharedCard disableInteractions>
          <h3 className='font-semibold'>Static card</h3>
          <p>Interactions disabled.</p>
        </SharedCard>
        <SharedCard tabIndex={0}>
          <h3 className='font-semibold'>Interactive card</h3>
          <p>Hover and focus this surface.</p>
        </SharedCard>
        <SharedCard as='button' type='button' className='w-full text-left'>
          <h3 className='font-semibold'>Button card</h3>
          <p>Uses the shared card styles on a button.</p>
        </SharedCard>
      </Stack>
    </Example>
  )
}

export function SeparatorDemo() {
  return (
    <Example title='Horizontal and vertical'>
      <Stack>
        <p>Section above</p>
        <Separator />
        <p>Section below</p>
        <div className='flex h-8 items-center gap-4'>
          <span>Overview</span>
          <Separator orientation='vertical' />
          <span>Activity</span>
          <Separator orientation='vertical' />
          <span>Settings</span>
        </div>
      </Stack>
    </Example>
  )
}

export function SkeletonDemo() {
  return (
    <Example title='Avatar, text, card and table placeholders'>
      <Stack>
        <div className='flex items-center gap-4'>
          <Skeleton className='size-12 rounded-full' />
          <div className='flex-1 space-y-3'>
            <Skeleton className='h-4 w-3/4' />
            <Skeleton className='h-3 w-1/2' />
          </div>
        </div>
        <Skeleton className='h-40 w-full rounded-xl' />
        {[1, 2, 3].map((row) => (
          <div key={row} className='flex gap-4'>
            <Skeleton className='h-8 w-1/4' />
            <Skeleton className='h-8 w-3/4' />
          </div>
        ))}
      </Stack>
    </Example>
  )
}

export function ProgressDemo() {
  return (
    <Example title='Empty, partial and complete'>
      <Stack>
        {[0, 25, 50, 75, 100].map((value) => (
          <div key={value} className='space-y-2'>
            <p className='text-sm'>{value}%</p>
            <Progress value={value} aria-label={`${value}% complete`} />
          </div>
        ))}
      </Stack>
    </Example>
  )
}

export function TabsDemo() {
  return (
    <>
      {(['default', 'line'] as const).flatMap((variant) =>
        (['horizontal', 'vertical'] as const).map((orientation) => (
          <Example key={`${variant}-${orientation}`} title={`${variant} · ${orientation}`}>
            <Tabs defaultValue='overview' orientation={orientation} className='w-full'>
              <TabsList variant={variant} aria-label={`${variant} ${orientation} tabs`}>
                <TabsTrigger value='overview'>Overview</TabsTrigger>
                <TabsTrigger value='activity'>Activity</TabsTrigger>
                <TabsTrigger value='disabled' disabled>
                  Disabled
                </TabsTrigger>
              </TabsList>
              <TabsContent value='overview' className='p-4'>
                Overview panel content.
              </TabsContent>
              <TabsContent value='activity' className='p-4'>
                Activity panel content.
              </TabsContent>
            </Tabs>
          </Example>
        )),
      )}
    </>
  )
}

export function BreadcrumbDemo() {
  return (
    <Example title='Links, current page and collapsed segments'>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href='#home'>
              <HouseIcon className='size-4' />
              <span className='sr-only'>Home</span>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href='#customers'>Customers</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Alex Example</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </Example>
  )
}

export function GenericBreadcrumbDemo() {
  return (
    <Example title='Current showcase route'>
      <GenericBreadcrumb />
    </Example>
  )
}

export function LineDemo() {
  const [version, setVersion] = useState(0)
  return (
    <Example title='Solid, dashed and animated'>
      <Stack>
        <Line />
        <Line dashed />
        <Line dashed dashSize={10} dashSpacing={3} />
        <div key={version} className='space-y-5'>
          <Line animateFromDirection='left' animateStrokeColor='text-action-success' />
          <Line animateFromDirection='right' animateStrokeColor='text-action-destructive' />
        </div>
        <Button type='button' variant='secondary' onClick={() => setVersion((value) => value + 1)}>
          Replay animation
        </Button>
      </Stack>
    </Example>
  )
}

export function InitialsIconDemo() {
  return (
    <Example title='Size, shape and character count'>
      <InitialsIcon name='Alex Example' size={32} background='737373' />
      <InitialsIcon name='Alex Example' size={48} background='737373' />
      <InitialsIcon name='Alex Example' size={64} rounded={false} background='737373' />
      <InitialsIcon name='Alex Example' size={64} characterLength={1} background='737373' />
      <InitialsIcon name='Sam Sample' size={64} />
    </Example>
  )
}

function LiveTimers() {
  const [start] = useState(() => new Date())
  const [finished, setFinished] = useState(false)
  return (
    <Stack>
      <p>
        Stopwatch: <StopwatchTime start={start} />
      </p>
      <p>Countdown: {finished ? 'Finished' : <CountdownTime start={start} duration={90} onTimeUp={() => setFinished(true)} />}</p>
    </Stack>
  )
}
export function TimersDemo() {
  const [version, setVersion] = useState(0)
  return (
    <Example title='Live timers · 90 second countdown'>
      <LiveTimers key={version} />
      <Button type='button' variant='secondary' onClick={() => setVersion((value) => value + 1)}>
        Reset timers
      </Button>
    </Example>
  )
}

export function PresenceDemo() {
  const [active, setActive] = useState(false)
  return (
    <Example title='Toggle the animated content'>
      <Stack>
        <Button type='button' onClick={() => setActive((value) => !value)}>
          {active ? 'Hide' : 'Show'} content
        </Button>
        <SmoothPresenceTransition active={active} presenceTiming={{ showDelayMs: 150, minVisibleMs: 700 }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
          <SharedCard disableInteractions>Animated sample content</SharedCard>
        </SmoothPresenceTransition>
      </Stack>
    </Example>
  )
}

export function BreakpointsDemo() {
  return (
    <Example title='Resize the viewport around 768px'>
      <Stack>
        <ConditionalBreakpointRendering hideBreakPoint='767px'>
          <SharedCard disableInteractions>Mobile content: viewport is below 768px.</SharedCard>
        </ConditionalBreakpointRendering>
        <ConditionalBreakpointRendering showBreakPoint='768px'>
          <SharedCard disableInteractions>Desktop content: viewport is at least 768px.</SharedCard>
        </ConditionalBreakpointRendering>
      </Stack>
    </Example>
  )
}
