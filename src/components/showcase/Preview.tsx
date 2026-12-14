'use client'

import { Component, type ReactNode } from 'react'
import dynamic from 'next/dynamic'
import { Button } from '@/src/components/shadcn/button'
import type { ShowcaseId } from './registry'

type ClientShowcaseId = Exclude<ShowcaseId, 'page-heading' | 'app-version'>

const demos = {
  'button': dynamic(() => import('@/src/components/showcase/Buttons')),
  'badge': dynamic(() => import('./Display').then((module) => module.BadgeDemo)),
  'card': dynamic(() => import('./Display').then((module) => module.CardDemo)),
  'shared-card': dynamic(() => import('./Display').then((module) => module.SharedCardDemo)),
  'separator': dynamic(() => import('./Display').then((module) => module.SeparatorDemo)),
  'skeleton': dynamic(() => import('./Display').then((module) => module.SkeletonDemo)),
  'progress': dynamic(() => import('./Display').then((module) => module.ProgressDemo)),
  'tabs': dynamic(() => import('./Display').then((module) => module.TabsDemo)),
  'breadcrumb': dynamic(() => import('./Display').then((module) => module.BreadcrumbDemo)),
  'generic-breadcrumb': dynamic(() => import('./Display').then((module) => module.GenericBreadcrumbDemo)),
  'line': dynamic(() => import('./Display').then((module) => module.LineDemo)),
  'initials-icon': dynamic(() => import('./Display').then((module) => module.InitialsIconDemo)),
  'timers': dynamic(() => import('./Display').then((module) => module.TimersDemo)),
  'presence': dynamic(() => import('./Display').then((module) => module.PresenceDemo)),
  'breakpoints': dynamic(() => import('./Display').then((module) => module.BreakpointsDemo)),
  'input': dynamic(() => import('./Forms').then((module) => module.InputDemo)),
  'textarea': dynamic(() => import('./Forms').then((module) => module.TextareaDemo)),
  'label': dynamic(() => import('./Forms').then((module) => module.LabelDemo)),
  'checkbox': dynamic(() => import('./Forms').then((module) => module.CheckboxDemo)),
  'select': dynamic(() => import('./Forms').then((module) => module.SelectDemo)),
  'slider': dynamic(() => import('./Forms').then((module) => module.SliderDemo)),
  'input-otp': dynamic(() => import('./Forms').then((module) => module.OTPDemo)),
  'input-group': dynamic(() => import('./Forms').then((module) => module.InputGroupDemo)),
  'toggle': dynamic(() => import('./Forms').then((module) => module.ToggleDemo)),
  'toggle-group': dynamic(() => import('./Forms').then((module) => module.ToggleGroupDemo)),
  'form': dynamic(() => import('./Forms').then((module) => module.FormDemo)),
  'shared-input': dynamic(() => import('./Forms').then((module) => module.SharedInputDemo)),
  'searchable-select': dynamic(() => import('./Forms').then((module) => module.SearchableSelectDemo)),
  'field': dynamic(() => import('./Forms').then((module) => module.FieldDemo)),
  'form-field-error': dynamic(() => import('./Forms').then((module) => module.FormFieldErrorDemo)),
  'tooltip': dynamic(() => import('./Overlays').then((module) => module.TooltipDemo)),
  'shared-tooltip': dynamic(() => import('./Overlays').then((module) => module.SharedTooltipDemo)),
  'popover': dynamic(() => import('./Overlays').then((module) => module.PopoverDemo)),
  'dialog': dynamic(() => import('./Overlays').then((module) => module.DialogDemo)),
  'alert-dialog': dynamic(() => import('./Overlays').then((module) => module.AlertDialogDemo)),
  'confirmation-dialog': dynamic(() => import('./Overlays').then((module) => module.ConfirmationDialogDemo)),
  'drawer': dynamic(() => import('./Overlays').then((module) => module.DrawerDemo)),
  'dropdown-menu': dynamic(() => import('./Overlays').then((module) => module.DropdownMenuDemo)),
  'command': dynamic(() => import('./Overlays').then((module) => module.CommandDemo)),
  'shared-tabs': dynamic(() => import('./Workflows').then((module) => module.SharedTabsDemo)),
  'multi-stage': dynamic(() => import('./Workflows').then((module) => module.MultiStageDemo)),
  'drag-drop': dynamic(() => import('./Workflows').then((module) => module.DragDropDemo)),
  'table': dynamic(() => import('./Data').then((module) => module.TableDemo)),
  'data-table': dynamic(() => import('./Data').then((module) => module.DataTableDemo)),
  'chart': dynamic(() => import('./Data').then((module) => module.ChartDemo)),
  'login': dynamic(() => import('./Auth').then((module) => module.LoginDemo)),
  'signup': dynamic(() => import('./Auth').then((module) => module.SignupDemo)),
  'credential-form': dynamic(() => import('./Auth').then((module) => module.CredentialFormDemo)),
  'auth-buttons': dynamic(() => import('./Auth').then((module) => module.AuthButtonsDemo)),
  'navigation': dynamic(() => import('./Application').then((module) => module.NavigationDemo)),
  'navigation-abort': dynamic(() => import('./Application').then((module) => module.NavigationAbortDemo)),
  'theme-switcher': dynamic(() => import('./Application').then((module) => module.ThemeSwitcherDemo)),
  'language-switcher': dynamic(() => import('./Application').then((module) => module.LanguageSwitcherDemo)),
  'toasts': dynamic(() => import('./Application').then((module) => module.ToastsDemo)),
} satisfies Record<ClientShowcaseId, React.ComponentType<{ children?: ReactNode }>>

// A problem in one existing component must not make the catalog unusable.
class PreviewBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed)
      return (
        <div role='alert' className='border-action-invalid space-y-3 rounded-lg border p-5'>
          <p>This component could not render. Its existing implementation or dependencies need attention; details are available in the developer console.</p>
          <Button type='button' variant='secondary' onClick={() => this.setState({ failed: false })}>
            Retry preview
          </Button>
        </div>
      )
    return this.props.children
  }
}

export default function Preview({ id, children }: { id: ClientShowcaseId; children?: ReactNode }) {
  const Demo = demos[id]
  return (
    <PreviewBoundary key={id}>
      <div className='space-y-6'>
        <Demo>{children}</Demo>
      </div>
    </PreviewBoundary>
  )
}
