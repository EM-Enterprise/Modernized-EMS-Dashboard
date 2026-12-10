import 'server-only'
import { betterAuth } from 'better-auth'
import { mongodbAdapter } from 'better-auth/adapters/mongodb'
import { nextCookies } from 'better-auth/next-js'
import isEmpty from 'lodash/isEmpty'
import { headers } from 'next/headers'
import env from '@/lib/Shared/Env'
import getMongoDBClient from '@/src/lib/auth/mongoDBClient'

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

function createAuth() {
  return betterAuth({
    secret: env.AUTH_SECRET,
    database: mongodbAdapter(getMongoDBClient().db(env.MONGODB_DATABASE_NAME)),
    rateLimit: {
      enabled: env.NEXT_PUBLIC_MODE === 'test' ? false : true,
    },
    user: {
      modelName: 'users',
    },
    account: {
      modelName: 'accounts',
      fields: {
        userId: 'user_id',
      },
    },
    session: {
      modelName: 'sessions',
      fields: {
        userId: 'user_id',
      },
    },
    verification: {
      modelName: 'verification_tokens',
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
    plugins: [nextCookies()],
  })
}

let auth: ReturnType<typeof createAuth> | undefined

// Route modules are imported during build; initialize auth only when handling requests.
export function getAuth(): ReturnType<typeof createAuth> {
  return (auth ??= createAuth())
}

async function getSession() {
  const requestHeaders = await headers()
  return getAuth().api.getSession({ headers: requestHeaders })
}

export type BetterAuthUser = NonNullable<Awaited<ReturnType<typeof getSession>>>['user']

export async function getServerSession(): Promise<NonNullable<Awaited<ReturnType<typeof getSession>>> | { user?: undefined; session?: undefined }> {
  const session = await getSession()

  return session ?? { user: undefined, session: undefined }
}
