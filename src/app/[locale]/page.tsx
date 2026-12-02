import PageHeading from '@/src/components/Shared/PageHeading'

export default function Home() {
  return (
    <div className=''>
      <PageHeading title='EMS-Dashboard' showBreadcrumbs={false} />
      <div className='flex flex-col gap-3 tracking-wide'>
        <p className='text-neutral-700 dark:text-neutral-300'></p>
      </div>
    </div>
  )
}
