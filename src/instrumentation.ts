export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { validateEnv } = await import('./lib/Shared/Env')
    validateEnv()

    const { initializeFileLogging } = await import('./lib/log/Logger')
    initializeFileLogging()
  }
}
