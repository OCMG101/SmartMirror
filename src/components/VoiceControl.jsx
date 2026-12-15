import { useEffect, useRef, useState } from 'react'
import { Mic } from 'lucide-react'

const SpeechRecognition =
  typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : undefined

const UNSUPPORTED = {
  ok: false,
  text: 'Voice input is not supported in this browser. Try Chrome or Edge, or use the buttons.',
}

const ERRORS = {
  'not-allowed': 'Microphone access was blocked. Allow microphone permission and try again.',
  'service-not-allowed': 'Microphone access was blocked. Allow microphone permission and try again.',
  'no-speech': "I didn't hear anything. Tap the mic and try again.",
  'audio-capture': 'No microphone was found.',
  network: 'Speech recognition needs an internet connection.',
}

// Microphone button + status pill. `onCommand(text)` must return { ok, text }.
export default function VoiceControl({ onCommand, onListenStart }) {
  const [listening, setListening] = useState(false)
  const [heard, setHeard] = useState('')
  const [feedback, setFeedback] = useState(SpeechRecognition ? null : UNSUPPORTED)
  const recognitionRef = useRef(null)
  const commandRef = useRef(onCommand)

  useEffect(() => {
    commandRef.current = onCommand
  }, [onCommand])

  // Hide feedback after a few seconds
  useEffect(() => {
    if (!feedback) return
    const id = setTimeout(() => {
      setFeedback(null)
      setHeard('')
    }, 7000)
    return () => clearTimeout(id)
  }, [feedback])

  useEffect(() => () => recognitionRef.current?.abort(), [])

  const toggle = () => {
    if (!SpeechRecognition) {
      setFeedback(UNSUPPORTED)
      return
    }
    if (listening) {
      recognitionRef.current?.stop()
      return
    }

    onListenStart?.() // stop the mirror talking so it doesn't hear itself

    const rec = new SpeechRecognition()
    rec.lang = 'en-US'
    rec.interimResults = true
    rec.continuous = false

    let handled = false

    rec.onstart = () => {
      setListening(true)
      setHeard('')
      setFeedback(null)
    }
    rec.onresult = (event) => {
      const text = Array.from(event.results)
        .map((r) => r[0].transcript)
        .join(' ')
        .trim()
      setHeard(text)
      if (event.results[event.results.length - 1].isFinal && !handled) {
        handled = true
        setFeedback(commandRef.current(text))
      }
    }
    rec.onerror = (event) => {
      if (event.error === 'aborted') return
      handled = true
      setFeedback({ ok: false, text: ERRORS[event.error] || 'Voice input failed. Please try again.' })
    }
    rec.onend = () => setListening(false)

    recognitionRef.current = rec
    try {
      rec.start()
    } catch {
      setFeedback({ ok: false, text: 'Could not start the microphone. Please try again.' })
    }
  }

  const statusClass = listening ? 'listening' : feedback && !feedback.ok ? 'error' : ''

  return (
    <>
      {(listening || feedback) && (
        <div className={`voice-status ${statusClass}`} role="status" aria-live="polite">
          {listening ? (
            <>
              <span className="pulse-dot" aria-hidden="true" />
              <span>{heard ? `“${heard}”` : 'Listening…'}</span>
            </>
          ) : (
            <>
              {heard && <span className="heard">“{heard}”</span>}
              <span>{feedback.text}</span>
            </>
          )}
        </div>
      )}
      <button
        type="button"
        className={`btn ${listening ? 'listening' : ''}`}
        onClick={toggle}
        aria-pressed={listening}
        aria-label={listening ? 'Stop listening' : 'Start voice command'}
        title={listening ? 'Stop listening' : 'Speak a command'}
      >
        <Mic size={20} aria-hidden="true" />
        <span>{listening ? 'Listening' : 'Voice'}</span>
      </button>
    </>
  )
}
