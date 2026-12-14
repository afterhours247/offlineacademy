import { NextRequest, NextResponse } from 'next/server'

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

function requestHosts(request: NextRequest) {
  const hosts = new Set<string>()
  for (const value of [request.headers.get('host'), request.headers.get('x-forwarded-host')]) {
    for (const host of value?.split(',') ?? []) if (host.trim()) hosts.add(host.trim().toLowerCase())
  }
  return hosts
}

/**
 * Reject state-changing API calls made by other websites. The API parses JSON
 * whatever the Content-Type, so a cross-site "simple" request would otherwise
 * reach it with no CORS preflight. Requests without browser origin headers
 * (CLI scripts, curl, workers) are not affected.
 */
export function middleware(request: NextRequest) {
  if (SAFE_METHODS.has(request.method)) return NextResponse.next()

  const origin = request.headers.get('origin')
  if (origin) {
    let originHost: string
    try { originHost = new URL(origin).host.toLowerCase() }
    catch { originHost = '' }
    if (!originHost || !requestHosts(request).has(originHost)) {
      return NextResponse.json({ error: 'Cross-site requests are not allowed.' }, { status: 403 })
    }
    return NextResponse.next()
  }

  const fetchSite = request.headers.get('sec-fetch-site')
  if (fetchSite === 'cross-site' || fetchSite === 'same-site') {
    return NextResponse.json({ error: 'Cross-site requests are not allowed.' }, { status: 403 })
  }
  return NextResponse.next()
}

export const config = {
  matcher: '/api/:path*',
}
