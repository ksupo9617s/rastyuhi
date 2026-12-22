import { useEffect, useState } from 'react'
import { useAppState } from '../context/AppState'

export function usePhotoUrl(photoId: string | null): string | null {
  const { repo } = useAppState()
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    let objectUrl: string | null = null
    let cancelled = false

    if (!photoId) {
      setUrl(null)
      return
    }

    void repo.getPhoto(photoId).then((photo) => {
      if (!photo || cancelled) return
      objectUrl = URL.createObjectURL(photo.blob)
      setUrl(objectUrl)
    })

    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [photoId, repo])

  return url
}
