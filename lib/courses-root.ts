import { resolve } from 'path'
import { prisma } from '@/lib/prisma'

export const DEFAULT_COURSES_ROOT = './My_Courses'

/**
 * The course root pinned by the server's environment, if any.
 *
 * When COURSES_ROOT is set (the Docker image and compose file set it), it wins
 * over the database setting and the Settings page cannot change it. The root
 * bounds which files /api/files serves and which folders "Delete from disk"
 * may remove, so it must not be something any visitor can repoint (at `/`,
 * say).
 */
export function getPinnedCoursesRoot(): string | null {
  const value = process.env.COURSES_ROOT?.trim()
  return value ? value : null
}

/** The folder courses are scanned from and served out of. */
export async function getCoursesRootPath(): Promise<string> {
  const pinned = getPinnedCoursesRoot()
  if (pinned) return pinned
  try {
    const setting = await prisma.setting.findUnique({ where: { key: 'coursesRoot' } })
    return setting?.value || DEFAULT_COURSES_ROOT
  } catch {
    return DEFAULT_COURSES_ROOT
  }
}

/** True when `value` names the same folder as the pinned root. */
export function isPinnedCoursesRoot(value: string): boolean {
  const pinned = getPinnedCoursesRoot()
  return pinned !== null && resolve(value) === resolve(pinned)
}
