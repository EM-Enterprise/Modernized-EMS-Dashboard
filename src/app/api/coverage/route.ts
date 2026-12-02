import { NextResponse } from 'next/server'

export function GET() {
  return NextResponse.json({
    //@ts-ignore
    coverage: global.__coverage__ || null,
  })
}
