import { usePhotoUrl } from '../hooks/usePhotoUrl'
import { PlantPlaceholderArt } from './illustrations'

export function PlantPhoto({
  photoId,
  alt,
  className = '',
  bleed = false,
}: {
  photoId: string | null
  alt: string
  className?: string
  bleed?: boolean
}) {
  const url = usePhotoUrl(photoId)
  if (url) {
    return <img src={url} alt={alt} className={`h-full w-full object-cover ${className}`} />
  }
  return <PlantPlaceholderArt bleed={bleed} className={`h-full w-full ${className}`} />
}
