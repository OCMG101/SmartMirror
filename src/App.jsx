import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Camera, CameraOff, Volume2, VolumeX, X } from 'lucide-react'
import CameraMirror from './components/CameraMirror.jsx'
import Home from './components/Home.jsx'
import Weather from './components/Weather.jsx'
import Calendar from './components/Calendar.jsx'
import News from './components/News.jsx'
import Reminders from './components/Reminders.jsx'
import Navigation, { NAV_ITEMS } from './components/Navigation.jsx'
import VoiceControl from './components/VoiceControl.jsx'

/* ---------- Sample data ---------- */

// Sample weather, used until live data loads (or if location is unavailable)
const WEATHER = { temp: 25, condition: 'Sunny', humidity: 58 }

// Open-Meteo WMO weather codes -> short description
const describeWeather = (code) =>
  code === 0 ? 'Sunny'
  : code <= 2 ? 'Partly cloudy'
  : code === 3 ? 'Cloudy'
  : code <= 48 ? 'Foggy'
  : code <= 57 ? 'Drizzle'
  : code <= 67 ? 'Rainy'
  : code <= 77 ? 'Snowy'
  : code <= 82 ? 'Showers'
  : 'Thunderstorm'

const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}
const to12h = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number)
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
}

const DEFAULT_EVENTS = [
  { at: '08:30', title: 'Morning stand-up' },
  { at: '11:00', title: 'Project meeting' },
  { at: '13:00', title: 'Lunch break' },
  { at: '15:30', title: 'Study group' },
  { at: '18:00', title: 'Gym session' },
  { at: '20:00', title: 'Dinner' },
]

// Sort by time and add the numeric `minutes` and display `label` the UI needs
const buildActivities = (events) =>
  [...events]
    .sort((a, b) => toMinutes(a.at) - toMinutes(b.at))
    .map((a) => ({ ...a, minutes: toMinutes(a.at), label: to12h(a.at) }))

const NEWS = [
  {
    title: 'City launches new electric bus routes',
    text: 'Three new routes aim to cut commute times and reduce emissions across the city.',
  },
  {
    title: 'Student team wins regional robotics contest',
    text: 'Young engineers took first place with an autonomous delivery robot.',
  },
  {
    title: 'Clear skies expected for the weekend',
    text: 'Forecasters predict dry, sunny and mild conditions for most areas.',
  },
]

// Kenyan news via RSS (Capital FM), converted to JSON by rss2json. The NEWS array above is the fallback.
const NEWS_FEED = 'https://www.capitalfm.co.ke/news/feed/'

// Strip HTML tags and decode entities like &#8217;
const plainText = (html) =>
  (new DOMParser().parseFromString(html || '', 'text/html').body.textContent || '')
    .replace(/The post .* appeared first on .*$/i, '')
    .trim()

const REMINDERS = [
  'Drink a glass of water',
  'Submit your assignment by 5 PM',
  'Pack your laptop and charger',
  'Take a 10-minute walk',
]

/* ---------- Helpers ---------- */

const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window

// Female English voices, best-sounding first. Availability depends on browser and OS:
// Edge has the "Natural" online voices, Chrome has the Google ones, macOS/iOS have Samantha, Ava, etc.
const VOICE_PREFERENCES = [
  /(aria|jenny|sonia|libby|emma|ava|michelle|ana).*natural/i,
  /(ava|allison|susan|zoe|samantha|serena|karen|moira|tessa).*(premium|enhanced)/i,
  /google uk english female/i,
  /samantha|serena|karen|moira|tessa|zira|hazel/i,
  /female/i,
]

const pickVoice = () => {
  const voices = window.speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang))
  for (const pattern of VOICE_PREFERENCES) {
    const match = voices.find((v) => pattern.test(v.name))
    if (match) return match
  }
  return null // browser default
}

const USER_NAME = 'Oliver'

const greetingFor = (d) => {
  const h = d.getHours()
  const part = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
  return `${part}, ${USER_NAME}`
}

const dateSentence = (d) =>
  `Today is ${d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}.`

const timeSentence = (d) =>
  `The time is ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}.`

const weatherSentence = (w, place) =>
  `Today's weather${place ? ` in ${place}` : ''} is ${w.condition.toLowerCase()}, with a temperature of ${w.temp} degrees Celsius and ${w.humidity} percent humidity.`

const activitiesSentence = (d, activities) => {
  const mins = d.getHours() * 60 + d.getMinutes()
  const next = activities.filter((a) => a.minutes > mins).slice(0, 3)
  if (!next.length) return 'You have no more activities today.'
  const list = next.map((a) => `${a.title} at ${a.label}`).join(', ')
  return `You have ${next.length} upcoming ${next.length === 1 ? 'activity' : 'activities'}: ${list}.`
}

// What the mirror says for each section. `c` holds the current data: { d, weather, place, news, reminders, activities }
const SPEECH = {
  home: (c) =>
    `${greetingFor(c.d)}. ${dateSentence(c.d)} ${timeSentence(c.d)} ${weatherSentence(c.weather, c.place)}`,
  weather: (c) => weatherSentence(c.weather, c.place),
  calendar: (c) => activitiesSentence(c.d, c.activities),
  news: (c) => `Here are today's headlines. ${c.news.map((n) => n.title).join('. ')}.`,
  reminders: (c) => `Here are your reminders. ${c.reminders.join('. ')}.`,
}

// "Move gym to 7 PM" -> { query: 'gym', at: '19:00' }
const parseMoveEvent = (text) => {
  const m = text.match(
    /(?:move|reschedule|change|shift|push)\s+(?:(?:the\s+)?(?:time|timing)\s+(?:of|for)\s+)?(?:the\s+|my\s+)?(.+?)\s+(?:to|for|at)\s+(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s?m\.?/i
  )
  if (!m) return null
  let h = Number(m[2]) % 12
  if (m[4].toLowerCase() === 'p') h += 12
  return { query: m[1].trim(), at: `${String(h).padStart(2, '0')}:${m[3] || '00'}` }
}

// Ignore case and punctuation so "stand up" matches "Morning stand-up"
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

// "Add meeting with Sam at 3 PM" / "Schedule gym at 6:30 PM" -> { title, at: '15:00' }
const parseAddEvent = (text) => {
  const m = text.match(
    /(?:add|schedule)\s+(?:to (?:my )?calendar\s+)?(?:an? )?(?:event |appointment )?(.+?)\s+at\s+(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s?m\.?/i
  )
  if (!m) return null
  let h = Number(m[2]) % 12
  if (m[4].toLowerCase() === 'p') h += 12
  return { title: m[1].trim().replace(/[.?!]$/, ''), at: `${String(h).padStart(2, '0')}:${m[3] || '00'}` }
}

// "Add reminder call the bank" / "Remind me to buy milk" -> "call the bank" / "buy milk"
const parseAddReminder = (text) => {
  const m = text.match(
    /(?:add (?:a )?reminder(?: to| that)?|set (?:a )?reminder (?:to |for )?|remind me (?:to |about )?)\s*(.+)/i
  )
  return m ? m[1].trim().replace(/[.?!]$/, '') : null
}

// Simple keyword matching for voice commands
const parseCommand = (text) => {
  const t = text.toLowerCase().replace(/[^a-z\s]/g, ' ')
  if (/\btime\b/.test(t)) return 'time'
  if (/weather/.test(t)) return 'weather'
  if (/calendar|schedule|activit/.test(t)) return 'calendar'
  if (/news|headline/.test(t)) return 'news'
  if (/reminder/.test(t)) return 'reminders'
  if (/\bhome\b|\bback\b/.test(t)) return 'home'
  return null
}

/* ---------- App ---------- */

export default function App() {
  const [now, setNow] = useState(() => new Date())
  const [view, setView] = useState('home')
  const [cameraOn, setCameraOn] = useState(true)
  const [cameraError, setCameraError] = useState('')
  const [speaking, setSpeaking] = useState(false)
  const utteranceId = useRef(0)
  const [weather, setWeather] = useState(WEATHER)
  const [place, setPlace] = useState('')
  const [news, setNews] = useState(NEWS)

  // Reminders are saved in the browser so they survive a refresh
  const [reminders, setReminders] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('reminders'))
      if (Array.isArray(saved)) return saved
    } catch {
      /* ignore unreadable data */
    }
    return REMINDERS
  })

  useEffect(() => {
    try {
      localStorage.setItem('reminders', JSON.stringify(reminders))
    } catch {
      /* storage unavailable */
    }
  }, [reminders])

  // Calendar events are saved in the browser too
  const [events, setEvents] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('events'))
      if (Array.isArray(saved)) return saved
    } catch {
      /* ignore unreadable data */
    }
    return DEFAULT_EVENTS
  })

  useEffect(() => {
    try {
      localStorage.setItem('events', JSON.stringify(events))
    } catch {
      /* storage unavailable */
    }
  }, [events])

  const activities = useMemo(() => buildActivities(events), [events])

  // Live Kenyan headlines (falls back to sample news)
  useEffect(() => {
    const load = () =>
      fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(NEWS_FEED)}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.status !== 'ok' || !d.items?.length) return
          setNews(
            d.items.slice(0, 3).map((i) => {
              const text = plainText(i.description)
              return {
                title: plainText(i.title),
                text: text.length > 140 ? `${text.slice(0, 140).trim()}…` : text,
              }
            })
          )
        })
        .catch(() => {}) // keep sample news on failure

    load()
    const id = setInterval(load, 15 * 60 * 1000) // refresh every 15 minutes
    return () => clearInterval(id)
  }, [])

  // Live weather and place name from the device location (falls back to sample data)
  useEffect(() => {
    if (!navigator.geolocation) return

    const load = () =>
      navigator.geolocation.getCurrentPosition(
        async ({ coords: { latitude, longitude } }) => {
          try {
            const [w, g] = await Promise.all([
              fetch(
                `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code`
              ).then((r) => r.json()),
              fetch(
                `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
              ).then((r) => r.json()),
            ])
            setWeather({
              temp: Math.round(w.current.temperature_2m),
              humidity: w.current.relative_humidity_2m,
              condition: describeWeather(w.current.weather_code),
            })
            setPlace(g.city || g.locality || '')
          } catch {
            /* keep sample data */
          }
        },
        () => {}, // permission denied or unavailable: keep sample data
        { timeout: 10000 }
      )

    load()
    const id = setInterval(load, 30 * 60 * 1000) // refresh every 30 minutes
    return () => clearInterval(id)
  }, [])

  // Live clock
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  // Speech output
  const speak = useCallback((text) => {
    if (!speechSupported) return
    const synth = window.speechSynthesis
    synth.cancel()
    const id = ++utteranceId.current
    const utterance = new SpeechSynthesisUtterance(text)
    const voice = pickVoice()
    if (voice) {
      utterance.voice = voice
      utterance.lang = voice.lang
    } else {
      utterance.lang = 'en-US'
    }
    utterance.rate = 0.93 // slightly slower sounds more natural
    utterance.onstart = () => id === utteranceId.current && setSpeaking(true)
    const done = () => id === utteranceId.current && setSpeaking(false)
    utterance.onend = done
    utterance.onerror = done
    synth.speak(utterance)
  }, [])

  const stopSpeaking = useCallback(() => {
    if (!speechSupported) return
    utteranceId.current++
    window.speechSynthesis.cancel()
    setSpeaking(false)
  }, [])

  // Browsers only allow speech after a user gesture, so greet on the first tap
  useEffect(() => {
    const greet = () => {
      const d = new Date()
      speak(`${greetingFor(d)}. ${dateSentence(d)} ${timeSentence(d)}`)
    }
    window.addEventListener('pointerdown', greet, { once: true })
    return () => window.removeEventListener('pointerdown', greet)
  }, [speak])

  useEffect(() => stopSpeaking, [stopSpeaking])

  // Chrome loads its voice list lazily; asking early makes sure it is ready when we speak
  useEffect(() => {
    if (speechSupported) window.speechSynthesis.getVoices()
  }, [])

  // Voice commands
  const handleVoiceCommand = useCallback(
    (text) => {
      // Check "add reminder ..." first, or words like "time" would be taken as another command
      const newReminder = parseAddReminder(text)
      if (newReminder) {
        const item = newReminder.charAt(0).toUpperCase() + newReminder.slice(1)
        setReminders((r) => [item, ...r]) // newest first, so it shows in the Home card
        setView('reminders')
        speak(`Okay, I've added a reminder: ${item}.`)
        return { ok: true, text: `Added: ${item}` }
      }

      // "Move gym to 7 PM" (checked before adding, since "reschedule ... at 7 PM" looks like an add)
      const move = parseMoveEvent(text)
      if (move) {
        const q = norm(move.query)
        const matches = events.filter((e) => {
          const t = norm(e.title)
          return t.includes(q) || q.includes(t)
        })
        if (matches.length !== 1) {
          const msg = matches.length
            ? `More than one activity matches "${move.query}". Please be more specific.`
            : `I couldn't find "${move.query}" in your calendar.`
          speak(msg)
          return { ok: false, text: msg }
        }
        const target = matches[0]
        setEvents((list) => list.map((e) => (e === target ? { ...e, at: move.at } : e)))
        setView('calendar')
        speak(`Okay, I've moved ${target.title} to ${to12h(move.at)}.`)
        return { ok: true, text: `Moved ${target.title} to ${to12h(move.at)}` }
      }

      // "Add meeting at 3 PM" / "Schedule gym at 6:30 PM"
      const newEvent = parseAddEvent(text)
      if (newEvent) {
        const title = newEvent.title.charAt(0).toUpperCase() + newEvent.title.slice(1)
        setEvents((list) => [...list, { at: newEvent.at, title }])
        setView('calendar')
        const reply = `Okay, I've added ${title} at ${to12h(newEvent.at)}.`
        speak(reply)
        return { ok: true, text: `Added: ${title}, ${to12h(newEvent.at)}` }
      }
      if (/\b(add|schedule)\b.*\bat\b/i.test(text)) {
        speak('Please include AM or PM in the time.')
        return { ok: false, text: 'Include AM or PM, like "add meeting at 3 PM".' }
      }

      const command = parseCommand(text)
      if (!command) {
        const reply = `Sorry, I didn't understand that. Try "show weather" or "what time is it?"`
        speak("Sorry, I didn't understand that.")
        return { ok: false, text: reply }
      }
      const d = new Date()
      if (command === 'time') {
        const reply = timeSentence(d)
        speak(reply)
        return { ok: true, text: reply }
      }
      setView(command)
      speak(SPEECH[command]({ d, weather, place, news, reminders, activities }))
      return { ok: true, text: `Opening ${NAV_ITEMS.find((i) => i.id === command).label}` }
    },
    [speak, weather, place, news, reminders, activities, events]
  )

  // Camera
  const handleCameraError = useCallback((message) => {
    setCameraError(message)
    setCameraOn(false)
  }, [])

  const toggleCamera = () => {
    setCameraError('')
    setCameraOn((on) => !on)
  }

  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const upcoming = activities.filter((a) => a.minutes > nowMinutes)
  const label = NAV_ITEMS.find((i) => i.id === view).label
  const title = view === 'weather' && place ? `${label} · ${place}` : label

  const renderSection = () => {
    switch (view) {
      case 'weather':
        return <Weather weather={weather} />
      case 'calendar':
        return <Calendar activities={activities} nowMinutes={nowMinutes} />
      case 'news':
        return <News items={news} />
      case 'reminders':
        return <Reminders items={reminders} />
      default:
        return null
    }
  }

  return (
    <main className="app">
      <CameraMirror enabled={cameraOn} error={cameraError} onError={handleCameraError} />

      <div className="overlay">
        <Home
          now={now}
          greeting={greetingFor(now)}
          weather={weather}
          place={place}
          upcoming={upcoming}
          reminders={reminders}
          minimal={view !== 'home'}
        />

        {view !== 'home' && (
          <section className="glass panel" key={view} aria-label={title}>
            <header className="panel-head">
              <h2>{title}</h2>
              <button
                type="button"
                className="btn close-btn"
                onClick={() => setView('home')}
                aria-label="Close panel"
                title="Close"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </header>
            {renderSection()}
          </section>
        )}

        <div className="glass dock">
          <Navigation view={view} onNavigate={setView} />
          <span className="divider" aria-hidden="true" />
          <div className="controls">
            <VoiceControl onCommand={handleVoiceCommand} onListenStart={stopSpeaking} />
            <button
              type="button"
              className={`btn ${speaking ? 'active' : ''}`}
              onClick={speaking ? stopSpeaking : () => speak(SPEECH[view]({ d: new Date(), weather, place, news, reminders, activities }))}
              disabled={!speechSupported}
              aria-label={speaking ? 'Stop speaking' : 'Read this section aloud'}
              title={speechSupported ? (speaking ? 'Stop speaking' : 'Read aloud') : 'Speech output is not supported'}
            >
              {speaking ? <VolumeX size={20} aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />}
              <span>{speaking ? 'Stop' : 'Read'}</span>
            </button>
            <button
              type="button"
              className={`btn ${cameraOn ? 'active' : ''}`}
              onClick={toggleCamera}
              aria-pressed={cameraOn}
              aria-label={cameraOn ? 'Turn camera off' : 'Turn camera on'}
              title={cameraOn ? 'Turn camera off' : 'Turn camera on'}
            >
              {cameraOn ? <Camera size={20} aria-hidden="true" /> : <CameraOff size={20} aria-hidden="true" />}
              <span>Camera</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}