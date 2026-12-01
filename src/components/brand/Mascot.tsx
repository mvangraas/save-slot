import 'server-only'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { cn } from '@/lib/cn'

const FILE = 'saveslot-mascotte.png'

/** Reads the PNG's own width/height (IHDR chunk) so the image keeps its exact proportions. */
function readMascot(): { src: string; width: number; height: number } | null {
  try {
    const buf = readFileSync(join(process.cwd(), 'public', FILE))
    const isPng = buf.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    if (!isPng) return null
    return { src: `/${FILE}`, width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
  } catch {
    return null
  }
}

/** The owner's mascot file, or null while it has not been added to public/ yet. */
export const MASCOT = readMascot()

/**
 * The Save Slot mascot. Always the original PNG via a plain <img>: never cropped, recoloured
 * or replaced by a drawing. Size it with a height class; the width follows the file's own
 * proportions. Renders nothing until public/saveslot-mascotte.png exists.
 */
export function Mascot({
  className,
  alt = '',
  priority = false,
}: {
  className?: string
  alt?: string
  priority?: boolean
}) {
  if (!MASCOT) return null
  return (
    // eslint-disable-next-line @next/next/no-img-element -- the original file must be shown as-is
    <img
      src={MASCOT.src}
      width={MASCOT.width}
      height={MASCOT.height}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      className={cn('h-auto w-auto max-w-none object-contain', className)}
    />
  )
}
