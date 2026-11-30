/** A picture's resized copies, as pages draw them. */
export type ResponsiveImage = {
  width: number
  height: number
  candidates: readonly { src: string; width: number; height: number }[]
}

/**
 * A generated list of pictures' resized copies, kept small because pages download it. Each picture
 * names the shared start of its copies' addresses, its own size, and which list of `widths` it was
 * resized to; copy `w` lives at `<base>.w<w>.jpg` and keeps the picture's shape.
 */
export type ResponsiveImageManifest = {
  readonly widths: readonly (readonly number[])[]
  readonly images: Readonly<
    Record<string, readonly [base: string, width: number, height: number, widths: number]>
  >
}

/** The address of a picture's copy `width` wide. */
export const candidateSrc = (base: string, width: number) => `${base}.w${width}.jpg`

/** The height of a copy `width` wide of a picture `fullWidth` by `fullHeight`. */
export const candidateHeight = (width: number, fullWidth: number, fullHeight: number) =>
  Math.round((width * fullHeight) / fullWidth)

/** One picture's resized copies, read from a generated list. */
export function decodeResponsiveImage(
  manifest: ResponsiveImageManifest,
  source: string,
): ResponsiveImage | undefined {
  const entry = manifest.images[source]
  if (!entry) return undefined
  const [base, width, height, list] = entry
  return {
    width,
    height,
    candidates: (manifest.widths[list] ?? []).map((candidate) => ({
      src: candidateSrc(base, candidate),
      width: candidate,
      height: candidateHeight(candidate, width, height),
    })),
  }
}
