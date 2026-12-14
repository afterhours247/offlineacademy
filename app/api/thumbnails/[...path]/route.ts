import { NextRequest, NextResponse } from 'next/server'
import { readFile, stat } from 'fs/promises'
import { extname, join, resolve, sep } from 'path'

// Serves /thumbnails/* (rewritten here in next.config.js) from public/thumbnails
// at request time. The scanner writes course thumbnails there while the app
// runs, and Next.js only serves public/ files that existed when the server
// started, so new thumbnails 404'd until a restart.

export const dynamic = 'force-dynamic'

const THUMBNAILS_ROOT = resolve(process.cwd(), 'public', 'thumbnails')

const MIME_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await params
  const filePath = resolve(THUMBNAILS_ROOT, ...segments)
  if (!filePath.startsWith(THUMBNAILS_ROOT + sep)) {
    return new NextResponse('Forbidden', { status: 403 })
  }

  const type = MIME_TYPES[extname(filePath).toLowerCase()]
  if (!type) return new NextResponse('Not Found', { status: 404 })

  try {
    const info = await stat(filePath)
    if (!info.isFile()) return new NextResponse('Not Found', { status: 404 })
    const body = await readFile(filePath)
    return new NextResponse(body, {
      headers: {
        'Content-Type': type,
        'Content-Length': String(info.size),
        // Thumbnails are rewritten in place under the same name: revalidate.
        'Cache-Control': 'no-cache',
        'Last-Modified': info.mtime.toUTCString(),
        // Downloaded SVGs come from third-party sites; never run their scripts.
        'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return new NextResponse('Not Found', { status: 404 })
  }
}
