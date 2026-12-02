import { betterAuth } from 'better-auth'
import { nextCookies } from 'better-auth/next-js'
import { anonymous } from 'better-auth/plugins'
import { isEmpty } from 'lodash'
import { headers } from 'next/headers'
import env from '@/lib/Shared/Env'
import _logger from '@/src/lib/log/Logger'

const logger = _logger.createModuleLogger('/' + import.meta.url.split('/').reverse().slice(0, 2).reverse().join('/')!)

type SocialProviders = NonNullable<Parameters<typeof betterAuth>[0]['socialProviders']>
type ProviderConfig<K extends keyof SocialProviders> = Partial<Pick<SocialProviders, K>>

/**
 * This simple utility function configures a given better-auth social-provider when it's respective environment-variables are set
 * @param name The name of the provider that is to be initialized / configured
 * @param clientId The id secret for the given provider
 * @param clientSecret The secrets for the given provider
 * @returns The configuration for the specfici provider
 */
const initProvider = <K extends keyof SocialProviders>(name: K, config: Partial<ProviderConfig<K>[K]>): ProviderConfig<K> => {
  if (isEmpty(config)) return {} as ProviderConfig<K>
  if (Object.values(config).some((val) => val === undefined)) return {} as ProviderConfig<K>

  const providerConfig = { [name]: config } as unknown as ProviderConfig<K>

  return providerConfig
}

export const auth = betterAuth({
  rateLimit: {
    enabled: env.NEXT_PUBLIC_MODE === 'test' ? false : true,
  },
  user: {
    modelName: 'User',
  },
  account: {
    modelName: 'Account',
    fields: {
      userId: 'user_id',
    },
  },
  session: {
    modelName: 'Session',
    fields: {
      userId: 'user_id',
    },
  },
  verification: {
    modelName: 'Verification',
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    autoSignIn: true,
  },
  socialProviders: {
    ...initProvider('github', { clientId: env.AUTH_GITHUB_ID, clientSecret: env.AUTH_GITHUB_SECRET }),
    ...initProvider('google', { clientId: env.AUTH_GOOGLE_ID, clientSecret: env.AUTH_GOOGLE_SECRET }),
  },
  plugins: [
    anonymous({
      onLinkAccount: async ({ anonymousUser, newUser }) => {
        logger.info(`[Better-Auth]: Anonymous user '${anonymousUser.user.email}' was linked to: '${newUser.user.email}'!`)
      },
    }),
    nextCookies(),
  ],
})
export type BetterAuthUser = NonNullable<Awaited<ReturnType<typeof auth.api.getSession<boolean>>>>['user']

export async function getServerSession(): Promise<NonNullable<Awaited<ReturnType<typeof auth.api.getSession<boolean>>>> | { user?: undefined; session?: undefined }> {
  const session = await auth.api.getSession({ headers: await headers() })

  return session ?? { user: undefined, session: undefined }
}
