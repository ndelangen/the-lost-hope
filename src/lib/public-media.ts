import { DEFAULT_AVATAR } from '#/definitions/media'
import { GENERATED_PUBLIC_ASSET_PATHS } from '#/generated/public-asset-paths'
import { GENERATED_RESPONSIVE_IMAGES } from '#/generated/responsive-images'
import { decodeResponsiveImage, type ResponsiveImage } from '#/lib/responsive-images'

const PUBLIC_ASSET_PATHS = new Set<string>(GENERATED_PUBLIC_ASSET_PATHS)
const RESPONSIVE_IMAGES = new Map(
  Object.keys(GENERATED_RESPONSIVE_IMAGES.images).map((source) => [
    source,
    decodeResponsiveImage(GENERATED_RESPONSIVE_IMAGES, source)!,
  ]),
)

export function responsiveImageFor(source: string): ResponsiveImage | undefined {
  return RESPONSIVE_IMAGES.get(source)
}

export function hasPublicAsset(source: string): boolean {
  if (responsiveImageFor(source)) return true
  if (!source.startsWith('/')) return true
  const path = source.split(/[?#]/u, 1)[0]
  return path ? PUBLIC_ASSET_PATHS.has(path) : false
}

export function publicAssetUrl(source: string, fallback = DEFAULT_AVATAR): string {
  const responsiveSource = responsiveImageFor(source)?.candidates[0]?.src
  if (responsiveSource) return responsiveSource
  return hasPublicAsset(source) ? source : fallback
}
