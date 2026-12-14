import { HandbagIcon, HouseIcon, PanelsTopLeftIcon } from 'lucide-react'
import { SideBarProps } from '@/components/root/Navigation/SideBar'
import { cn } from '@/src/lib/Shared/utils'

export const iconClasses = 'text-neutral-700 dark:text-neutral-200 size-6 flex-shrink-0 ml-[9px]'

export const sideBarConfiguration: SideBarProps = {
  title: 'EMS-Dashboard',
  elements: [
    {
      type: 'navigation',
      labelKey: 'home',
      href: '/',
      icon: <HouseIcon className={cn(iconClasses, 'stroke-[1.7]')} />,
    },
    {
      type: 'navigation',
      labelKey: 'orders',
      href: '/orders',
      icon: <HandbagIcon className={iconClasses} />,
    },
    {
      type: 'navigation',
      labelKey: 'showcase',
      href: '/showcase',
      icon: <PanelsTopLeftIcon className={iconClasses} />,
    },
  ],
}
