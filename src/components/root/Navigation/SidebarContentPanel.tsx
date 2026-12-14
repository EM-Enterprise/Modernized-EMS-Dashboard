import { cn } from '@/src/lib/Shared/utils'

export default function SidebarContentPanel({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <div className='flex flex-1'>
      <main
        className={cn('@container', 'px-4 py-5 md:p-8', 'flex flex-1 flex-col gap-2 overflow-auto bg-background md:rounded-l-2xl md:border md:border-border md:border-l-sidebar-border', className)}>
        {children}
      </main>
    </div>
  )
}
