import 'server-only'
import { MongoClient } from 'mongodb'
import env from '@/lib/Shared/Env'

const mongoGlobal = globalThis as typeof globalThis & {
  _mongoClient?: MongoClient
}

let client: MongoClient | undefined

export default function getMongoDBClient(): MongoClient {
  const cachedClient = process.env.NODE_ENV === 'development' ? mongoGlobal._mongoClient : client
  if (cachedClient) return cachedClient

  const args = new URLSearchParams(env.MONGODB_DATABASE_EXTRA_URI_ARGS)
  if (!args.has('authSource')) args.set('authSource', env.MONGODB_DATABASE_NAME)

  const uri = `mongodb://${env.MONGODB_DATABASE_HOST}:${env.MONGODB_DATABASE_PORT}/?${args}`
  client = new MongoClient(uri, {
    ...(env.MONGODB_DATABASE_USER && env.MONGODB_DATABASE_PASSWORD ? { auth: { username: env.MONGODB_DATABASE_USER, password: env.MONGODB_DATABASE_PASSWORD } } : {}),
  })

  // The driver connects on the first operation and reuses its connection pool.
  // Keep the client across development HMR; production uses the module cache.
  if (process.env.NODE_ENV === 'development') mongoGlobal._mongoClient = client

  return client
}
