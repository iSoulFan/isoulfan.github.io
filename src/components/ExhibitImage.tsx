import type { ImageAsset } from '../data/site'

export function ExhibitImage({
  file, alt, width, height, eager = false, priority = false,
}: ImageAsset & { eager?: boolean; priority?: boolean }) {
  const path = `${import.meta.env.BASE_URL}assets/${file}`

  return (
    <picture>
      <source srcSet={`${path}.webp`} type="image/webp" />
      <img
        src={`${path}.jpg`}
        alt={alt}
        width={width}
        height={height}
        loading={eager || priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding={priority ? 'auto' : 'async'}
      />
    </picture>
  )
}
