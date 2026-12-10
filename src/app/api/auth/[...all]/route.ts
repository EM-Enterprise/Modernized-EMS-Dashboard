import { toNextJsHandler } from 'better-auth/next-js'
import { getAuth } from '@/src/lib/auth/server'

const handler = (request: Request) => toNextJsHandler(getAuth()).GET(request)

export const GET = handler
export const POST = handler
