'use client'

import { useState } from 'react'
import { HouseIcon, SettingsIcon } from 'lucide-react'
import { Button } from '@/src/components/shadcn/button'
import { TooltipProvider } from '@/src/components/shadcn/tooltip'
import { CardStageJumpButton } from '@/src/components/Shared/CardStageJumpButton'
import DragDropContainer from '@/src/components/Shared/drag-drop/DragDropContainer'
import { DragDropItem } from '@/src/components/Shared/drag-drop/DragDropItem'
import { MultiStageBackButton, MultiStageNextButton } from '@/src/components/Shared/MultiStageProgress/MultiStageNavigationButtons'
import { MultiStageProgressBar } from '@/src/components/Shared/MultiStageProgress/MultiStageProgressBar'
import { MultiStageStoreProvider, useMultiStageStore } from '@/src/components/Shared/MultiStageProgress/MultiStageStoreProvider'
import { MutliStageRenderer } from '@/src/components/Shared/MultiStageProgress/MutliStageRenderer'
import { TabButton } from '@/src/components/Shared/tabs/TabButton'
import { TabsContentPanel } from '@/src/components/Shared/tabs/TabsContentPanel'
import { TabSelect } from '@/src/components/Shared/tabs/TabSelect'
import TabsProvider from '@/src/components/Shared/tabs/TabsProvider'
import { Example } from './Example'

const tabs = [
  { name: 'Overview', key: 'Overview', icon: HouseIcon },
  { name: 'Settings', key: 'Settings', icon: SettingsIcon },
]
export function SharedTabsDemo() {
  return (
    <Example title='Tab buttons, select and panels'>
      <TabsProvider tabs={tabs}>
        <div className='w-full space-y-5'>
          <div className='flex gap-5'>
            {tabs.map((tab) => (
              <TabButton key={tab.key} tab={tab} />
            ))}
          </div>
          <TabSelect aria-label='Select sample tab' />
          <TabsContentPanel tabKey='Overview'>Overview content.</TabsContentPanel>
          <TabsContentPanel tabKey='Settings'>Settings content.</TabsContentPanel>
        </div>
      </TabsProvider>
    </Example>
  )
}

const stages = [
  { stage: 1, title: 'Details' },
  { stage: 2, title: 'Review' },
  { stage: 3, title: 'Complete' },
]
function StageContent() {
  const enabled = useMultiStageStore((state) => state.enabled)
  const setEnabled = useMultiStageStore((state) => state.setEnabled)
  return (
    <div className='w-full space-y-10'>
      <MultiStageProgressBar />
      <div className='relative rounded-lg border border-border p-8'>
        {stages.map((stage) => (
          <MutliStageRenderer key={stage.stage} stage={stage.stage}>
            <h3 className='font-semibold'>{stage.title}</h3>
            <p>
              Sample stage {stage.stage} of {stages.length}.
            </p>
          </MutliStageRenderer>
        ))}
        <CardStageJumpButton targetStage={1} label='Back to details' />
      </div>
      <div className='flex flex-wrap gap-3'>
        <MultiStageBackButton variant='secondary'>Back</MultiStageBackButton>
        <MultiStageNextButton>Next</MultiStageNextButton>
        <Button type='button' variant='outline' onClick={() => setEnabled(!enabled, 'Sample flow is temporarily locked.')}>
          {enabled ? 'Lock' : 'Unlock'} flow
        </Button>
      </div>
    </div>
  )
}
export function MultiStageDemo() {
  return (
    <TooltipProvider>
      <Example title='Interactive stages with isolated state'>
        <MultiStageStoreProvider initialStoreProps={{ stage: 1, stages }} cacheOptions={{ cacheKey: 'showcase-multi-stage', disableCache: true }}>
          <StageContent />
        </MultiStageStoreProvider>
      </Example>
    </TooltipProvider>
  )
}

export function DragDropDemo() {
  const [version, setVersion] = useState(0)
  return (
    <>
      <Example title='Reorder these local items'>
        <div className='w-full max-w-xl space-y-4'>
          <DragDropContainer key={version} className='space-y-3'>
            {['Details', 'Review', 'Complete'].map((name, index) => (
              <DragDropItem key={name} name={`showcase-${name}`} initialIndex={index}>
                {name}
              </DragDropItem>
            ))}
          </DragDropContainer>
          <Button type='button' variant='secondary' onClick={() => setVersion((value) => value + 1)}>
            Reset order
          </Button>
        </div>
      </Example>
      <Example title='Disabled with hidden move indicators'>
        <DragDropContainer enabled={false} hideMoveIndicators className='w-full max-w-xl space-y-3'>
          <DragDropItem name='showcase-disabled' initialIndex={0}>
            Disabled item
          </DragDropItem>
        </DragDropContainer>
      </Example>
    </>
  )
}
