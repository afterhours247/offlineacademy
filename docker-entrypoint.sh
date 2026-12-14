#!/bin/sh
set -e

# Ensure bind-mounted runtime folders exist.
mkdir -p /app/My_Courses /app/prisma

# If the container starts as root, own the app's writable folders: the
# database, and the thumbnails the scanner writes (often a bind mount too).
# Both are small, so -R is safe.
#
# The course folder is left alone. It used to get `chmod -R 755` on every
# start, which walks every file (slow on a NAS share) and strips the group and
# other write bits the app needs for quiz caches and "delete from disk". If
# the app can't read the courses, fix the permissions on the host.
if [ "$(id -u)" = "0" ]; then
  mkdir -p /app/public/thumbnails/courses
  chown -R nextjs:nodejs /app/prisma /app/public/thumbnails 2>/dev/null || true
fi

# A fresh Docker deployment often bind-mounts an empty SQLite file.
# Initialize/update the Prisma schema before the Next.js server starts.
if [ -n "${DATABASE_URL:-}" ]; then
  echo "Initializing SQLite schema with Prisma..."
  gosu nextjs:nodejs ./node_modules/.bin/prisma db push --schema=/app/prisma/schema.prisma --skip-generate
fi

echo "Booting OfflineAcademy..."
exec gosu nextjs:nodejs "$@"