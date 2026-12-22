import { NextRequest, NextResponse } from 'next/server'
import { signed, safe, cookie, lifetime, allow, valid } from '@/lib/auth'
export function GET(req: NextRequest) {
  return NextResponse.json(
    { active: signed(req) },
    { headers: { 'Cache-Control': 'private, no-store' } },
  )
}
export async function POST(req: NextRequest) {
  if (!safe(req) || Number(req.headers.get('content-length')) > 1024)
    return new Response(null, { status: 403 })
  if (!allow('auth:' + req.headers.get('x-forwarded-for')?.split(',')[0], 10))
    return new Response(null, { status: 429 })
  const data = await req.json().catch(() => null)
  const logout = data?.logout === true
  if (!logout && !(typeof data?.key === 'string' && valid(data.key, Date.now(), 120)))
    return new Response(null, { status: 401 })
  const res = NextResponse.json({ active: !logout })
  res.cookies.set(cookie, logout ? '' : data.key, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.VERCEL === '1' || req.nextUrl.protocol === 'https:',
    path: '/',
    maxAge: logout ? 0 : lifetime,
  })
  return res
}
