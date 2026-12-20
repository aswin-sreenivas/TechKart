import { useState } from 'react'
import { getCategoryFallbackImage } from '../utils/media'

// Shows a fallback category image if the product image fails to load
function SafeImage(props) {
  const fallback = getCategoryFallbackImage(props.category)
  const [failedSrc, setFailedSrc] = useState(null)

  let activeSrc = props.src
  if (!props.src || failedSrc === props.src) {
    activeSrc = fallback
  }

  function handleError() {
    if (activeSrc !== fallback) {
      setFailedSrc(props.src)
    }
  }

  return (
    <img
      src={activeSrc}
      alt={props.alt}
      referrerPolicy="no-referrer"
      onError={handleError}
      className={props.className || ''}
    />
  )
}

export default SafeImage
