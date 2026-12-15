import { useEffect, useRef } from 'react'
import { CameraOff } from 'lucide-react'

function describeError(err) {
  switch (err?.name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'Camera access was blocked. Allow camera permission in your browser, then turn the camera on again.'
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'No camera was found on this device.'
    case 'NotReadableError':
      return 'The camera is being used by another app. Close it and try again.'
    default:
      return 'The camera could not be started.'
  }
}

// Full-screen live camera feed, flipped horizontally like a real mirror.
// `onError` must be a stable function (useCallback), or the stream restarts on every render.
export default function CameraMirror({ enabled, error, onError }) {
  const videoRef = useRef(null)

  useEffect(() => {
    if (!enabled) return
    const video = videoRef.current

    if (!navigator.mediaDevices?.getUserMedia) {
      onError('Camera is unavailable. Open this page on localhost or over HTTPS in a modern browser.')
      return
    }

    let stream = null
    let cancelled = false

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'user' }, audio: false })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop())
          return
        }
        stream = s
        video.srcObject = s
        video.play().catch(() => {})
      })
      .catch((err) => {
        if (!cancelled) onError(describeError(err))
      })

    return () => {
      cancelled = true
      stream?.getTracks().forEach((t) => t.stop())
      video.srcObject = null
    }
  }, [enabled, onError])

  return (
    <div className="camera">
      <video
        ref={videoRef}
        className={`camera-video ${enabled ? 'on' : ''}`}
        autoPlay
        playsInline
        muted
      />
      <div className="camera-vignette" />
      {!enabled && (
        <div className="camera-message" role="status">
          <CameraOff size={40} aria-hidden="true" />
          <p>{error || 'Camera is off. Tap the camera button to turn the mirror on.'}</p>
        </div>
      )}
    </div>
  )
}
