'use client'
import { type ReactNode, useState } from 'react'
import { UserRoundIcon } from 'lucide-react'
import { z } from 'zod'
import GithubSvg from '@/public/icons/social/GithubSvg'
import GoogleIcon from '@/public/icons/social/GoogleIcon'
import { AnonymousSigninButton } from '@/src/components/account/login/AnonymousSigninButton'
import AuthButton from '@/src/components/account/login/AuthButton'
import CredentialProviderForm from '@/src/components/account/login/CredentialProviderForm'
import LoginForm from '@/src/components/account/login/LoginForm'
import ProviderButton from '@/src/components/account/login/ProviderButton'
import SignupForm from '@/src/components/account/login/SignupForm'
import { SocialButton } from '@/src/components/account/SocialButton'
import { TooltipProvider } from '@/src/components/shadcn/tooltip'
import Field from '@/src/components/Shared/form/Field'
import { Example, Stack } from './Example'

// Capture runs before the actual component's handlers, including keyboard-activated
// button clicks and Enter-to-submit. The real authentication actions never run here.
function AuthenticationPreview({ children, buttonsOnly = false }: { children: ReactNode; buttonsOnly?: boolean }) {
  const [message, setMessage] = useState('')
  return (
    <div
      className='w-full max-w-md space-y-4'
      onSubmitCapture={(event) => {
        event.preventDefault()
        event.stopPropagation()
        setMessage('Preview only: form submission intercepted.')
      }}
      onClickCapture={(event) => {
        const target = event.target as HTMLElement
        if (target.closest('a') || (buttonsOnly && target.closest('button'))) {
          event.preventDefault()
          event.stopPropagation()
          setMessage('Preview only: authentication and navigation intercepted.')
        }
      }}>
      {children}
      <p role='status' className='text-sm text-muted-foreground'>
        {message || 'Authentication is disabled within this preview.'}
      </p>
    </div>
  )
}

export function LoginDemo() {
  return (
    <TooltipProvider>
      <Example title='Login form · visual and field interaction preview'>
        <AuthenticationPreview>
          <LoginForm />
        </AuthenticationPreview>
      </Example>
    </TooltipProvider>
  )
}
export function SignupDemo() {
  return (
    <TooltipProvider>
      <Example title='Signup form · visual and field interaction preview'>
        <AuthenticationPreview>
          <SignupForm />
        </AuthenticationPreview>
      </Example>
    </TooltipProvider>
  )
}

const sampleSchema = z.object({ email: z.email(), password: z.string().min(8) })
export function CredentialFormDemo() {
  return (
    <TooltipProvider>
      <Example title='Credential wrapper · local validation action'>
        <Stack>
          <CredentialProviderForm
            schema={sampleSchema}
            currentMode='login'
            formAction={async (_, values) => ({ success: false, values, rootError: 'Preview response: no authentication request was sent.' })}
            renderFields={({ form }) => (
              <>
                <Field form={form} name='email' label='Email' type='email' />
                <Field form={form} name='password' label='Password' type='password' />
              </>
            )}
          />
        </Stack>
      </Example>
    </TooltipProvider>
  )
}

export function AuthButtonsDemo({ children }: { children?: ReactNode }) {
  return (
    <Example title='Authentication wrappers · click and keyboard actions intercepted'>
      <AuthenticationPreview buttonsOnly>
        <div className='space-y-5'>
          <div className='space-y-2'>
            <h3 className='text-sm font-medium'>AuthButton</h3>
            <AuthButton auth_type='social' provider='github'>
              <GithubSvg className='size-6' />
              GitHub
            </AuthButton>
            <AuthButton auth_type='social' provider='github' disabled>
              <GithubSvg className='size-6' />
              Disabled
            </AuthButton>
          </div>
          <div className='space-y-2'>
            <h3 className='text-sm font-medium'>ProviderButton (unstyled primitive)</h3>
            <ProviderButton provider='github'>GitHub provider</ProviderButton>
          </div>
          <div className='space-y-2'>
            <h3 className='text-sm font-medium'>SocialButton</h3>
            <SocialButton icon={GithubSvg} provider='github' />
            <SocialButton icon={GoogleIcon} provider='google' />
          </div>
          <div className='space-y-2'>
            <h3 className='text-sm font-medium'>AnonymousSigninButton</h3>
            <AnonymousSigninButton icon={UserRoundIcon} />
          </div>
          <div className='space-y-2'>
            <h3 className='text-sm font-medium'>Configured GitHub and Google wrappers</h3>
            <p className='text-sm text-muted-foreground'>These two wrappers render only when their existing provider settings are enabled.</p>
            {children}
          </div>
        </div>
      </AuthenticationPreview>
    </Example>
  )
}
