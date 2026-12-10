import 'server-only'
import { z } from 'zod'

export const envSchema = z
  .object({
    BETTER_AUTH_URL: z.string().url().describe('Defines the trusted domains at which users can authenticate themselves'),
    NEXT_PUBLIC_BASE_URL: z.string().startsWith('http').includes('://'),
    AUTH_SECRET: z.base64(),

    MONGODB_DATABASE_HOST: z.string().min(1),
    MONGODB_DATABASE_PORT: z.coerce.number().int().min(1).max(65535).default(27017),
    MONGODB_DATABASE_NAME: z.string().min(1),
    MONGODB_DATABASE_USER: z.string().min(1).optional(),
    MONGODB_DATABASE_PASSWORD: z.string().min(1).optional(),
    MONGODB_DATABASE_EXTRA_URI_ARGS: z.string().optional().describe('MongoDB URI query parameters without the leading ?. authSource defaults to MONGODB_DATABASE_NAME unless explicitly provided.'),

    AUTH_GITHUB_ENABLED: z.boolean().optional().default(false),
    AUTH_GITHUB_ID: z.string().min(1, 'AUTH_GITHUB_ID cannot be empty!').optional(),
    AUTH_GITHUB_SECRET: z.string().min(1, 'AUTH_GITHUB_SECRET cannot be empty!').optional(),

    AUTH_GOOGLE_ENABLED: z.boolean().optional().default(false),
    AUTH_GOOGLE_ID: z.string().min(1, 'AUTH_GOOGLE_ID cannot be empty!').optional(),
    AUTH_GOOGLE_SECRET: z.string().min(1, 'AUTH_GOOGLE_SECRET cannot be empty!').optional(),

    SHOW_APP_VERSION: z
      .string()
      .transform((val) => val.toLowerCase().trim() === 'true')
      .optional(),
    NEXT_PUBLIC_MODE: z.preprocess((v) => v ?? process.env.NODE_ENV ?? 'production', z.enum(['test', 'production', 'development'])),
    //* Custom Provider
    CAPTURE_CLIENT_LOGS: z.stringbool().optional(),
    ENABLE_FILE_LOGGING: z.stringbool().optional().default(true),

    HELLOCASH_AUTH_TOKEN: z.string(),

    WOOCOMMERCE_DASHBOARD_BASE_URL: z.string().startsWith('http').includes('://'),
    WOOCOMMERCE_API_DOMAIN: z.string().startsWith('http').includes('://'),
    WOOCOMMERCE_CONSUMER_KEY: z.string().startsWith('ck_', { message: 'consumerKey must start with "ck_"' }).min(10, { message: 'consumerKey must be at least 10 characters long' }),
    WOOCOMMERCE_CONSUMER_SECRET: z.string().startsWith('cs_', { message: 'consumerSecret must start with "cs_"' }).min(10, { message: 'consumerSecret must be at least 10 characters long' }),
  })
  .superRefine((env, ctx) => {
    if (env.MONGODB_DATABASE_USER === undefined || env.MONGODB_DATABASE_PASSWORD === undefined) {
      ctx.addIssue({
        code: 'custom',
        path: [env.MONGODB_DATABASE_USER === undefined ? 'MongoDB_DATABASE_USER' : 'MongoDB_DATABASE_PASSWORD'],
        message: 'MongoDB authentication requires both MongoDB_DATABASE_USER and MongoDB_DATABASE_PASSWORD.',
      })
    }

    // Provider checks + logging
    const providers = [
      { name: 'GitHub', idKey: 'AUTH_GITHUB_ID' as const, secretKey: 'AUTH_GITHUB_SECRET' as const },
      { name: 'Google', idKey: 'AUTH_GOOGLE_ID' as const, secretKey: 'AUTH_GOOGLE_SECRET' as const },
    ]

    for (const p of providers) {
      const id = env[p.idKey]
      const secret = env[p.secretKey]

      const hasId = id !== undefined && id.length > 0
      const hasSecret = secret !== undefined && secret.length > 0

      // both missing: disabled
      if (!hasId && !hasSecret) {
        // console.info(`[.env] ${p.name} sign-in disabled (provide ${p.idKey} and ${p.secretKey} to enable it).`)
        continue
      }

      // partial auth-secrets --> throw error
      if (!hasId || !hasSecret) {
        if (!hasId) console.info(`[.env] ${p.name} sign-in disabled (missing ${p.idKey}).`)
        if (!hasSecret) console.info(`[.env] ${p.name} sign-in disabled (missing ${p.secretKey}).`)

        ctx.addIssue({
          code: 'custom',
          path: [!hasId ? p.idKey : p.secretKey],
          message: `${p.name} auth requires BOTH ${p.idKey} and ${p.secretKey} (either set both or leave both empty).`,
        })
        continue
      }
    }
  })
  .transform((schema): typeof schema => {
    const AUTH_GITHUB_ENABLED: boolean = schema.AUTH_GITHUB_ID !== undefined && schema.AUTH_GITHUB_SECRET !== undefined && schema.AUTH_GITHUB_ID.length > 0 && schema.AUTH_GITHUB_SECRET.length > 0
    const AUTH_GOOGLE_ENABLED: boolean = schema.AUTH_GOOGLE_ID !== undefined && schema.AUTH_GOOGLE_SECRET !== undefined && schema.AUTH_GOOGLE_ID.length > 0 && schema.AUTH_GOOGLE_SECRET.length > 0

    if (!AUTH_GITHUB_ENABLED) console.info('[.env] Overriding `AUTH_GITHUB_ENABLED`; GitHub sign-in disabled. (provide `AUTH_GITHUB_ID` and `AUTH_GITHUB_SECRET` variables to enable it)')
    if (!AUTH_GOOGLE_ENABLED) console.info('[.env] Overriding `AUTH_GOOGLE_ENABLED`; Google sign-in disabled. (provide `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` variables to enable it)')

    return {
      ...schema,
      AUTH_GITHUB_ENABLED,
      AUTH_GOOGLE_ENABLED,
    }
  })

export type Env = z.infer<typeof envSchema>

let cachedEnv: Env | undefined

/** Validate once per server instance, preserving the schema's defaults and transformations. */
export function validateEnv(): Env {
  if (cachedEnv) return cachedEnv

  const result = envSchema.safeParse(process.env)
  if (!result.success) {
    // Report field names and issue codes only: Zod messages can contain input values.
    const issues = result.error.issues.map((issue) => `${issue.path.join('.') || 'environment'} (${issue.code})`)
    throw new Error(`Invalid environment variables: ${issues.join(', ')}. Check the server environment configuration.`)
  }

  cachedEnv = result.data
  return cachedEnv
}

// Keep existing env.KEY consumers, without validating merely by importing a module
// during route collection. Instrumentation validates before requests are handled.
const env = new Proxy({} as Env, {
  get: (_target, key) => Reflect.get(validateEnv(), key),
  has: (_target, key) => Reflect.has(validateEnv(), key),
  ownKeys: () => Reflect.ownKeys(validateEnv()),
  getOwnPropertyDescriptor: (_target, key) => {
    const descriptor = Object.getOwnPropertyDescriptor(validateEnv(), key)
    return descriptor && { ...descriptor, configurable: true }
  },
})
export default env
