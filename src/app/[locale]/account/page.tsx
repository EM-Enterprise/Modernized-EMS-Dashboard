import { headers } from 'next/headers'
import { redirect, RedirectType } from 'next/navigation'
import { UserAvatar } from '@/src/components/root/Navigation/elements/SidebarUserBanner'
import Card from '@/src/components/Shared/Card'
import PageHeading from '@/src/components/Shared/PageHeading'
import { getScopedI18n } from '@/src/i18n/server-localization'
import { getAuth, getServerSession } from '@/src/lib/auth/server'
import { cn } from '@/src/lib/Shared/utils'

export default async function AccountPage() {
  const { session, user } = await getServerSession()

  if (!session || !user) {
    redirect('/account/login', RedirectType.replace)
  }

  const t = await getScopedI18n('AccountPage')

  return (
    <>
      <PageHeading title={t('title')} />

      <div className='mx-auto flex h-full max-w-lg items-center justify-center pb-12'>
        <Card as='form' disableInteractions className='flex min-w-sm flex-col gap-8 rounded-md p-6'>
          <div className='flex flex-col items-center gap-5'>
            <UserAvatar user={user} className='m-0 size-16 self-center' />
            <div className='flex flex-col items-center gap-2'>
              <span className='font-semibold capitalize'>{user.name}</span>

              <span className={cn('text-sm tracking-wide text-neutral-500 dark:text-neutral-400')}>{user.email}</span>
            </div>
          </div>

          <button
            type='submit'
            formAction={signout}
            className={cn(
              'rounded-md px-3 py-1.5 ring-1 hover:cursor-pointer hover:ring-[1.5px]',
              'bg-neutral-300/60 text-neutral-700 ring-neutral-400 dark:bg-neutral-700 dark:text-neutral-200 dark:ring-neutral-600',
              'hover:ring-ring-hover dark:hover:ring-ring-hover',
            )}>
            {t('signout_button_label')}
          </button>
        </Card>
      </div>
    </>
  )
}

async function signout() {
  'use server'

  const { user } = await getServerSession()

  await getAuth().api.signOut({ headers: await headers() })

  redirect('/account/login', RedirectType.replace)
}
