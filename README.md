# Smart Mirror

A smart mirror web app built with React, Vite, JavaScript and CSS. It shows your reflection through the device camera, overlays everyday information, and supports tap and voice interaction. No backend, database or external APIs; all data is sample data.

## Run

```bash
npm install
npm run dev
```

Open the local URL Vite prints (e.g. `http://localhost:5173`) and allow camera and microphone access when asked.

> Camera and microphone only work on `localhost` or over HTTPS. For a phone on your network, serve the app over HTTPS (e.g. a tunnel such as `ngrok`).

Production build: `npm run build` then `npm run preview`.

## Browser support

Use **Chrome** or **Edge** for full voice input. Firefox does not support `SpeechRecognition`; the app shows a message and everything else still works.

## Features

- **Mirror**: live `getUserMedia` camera, flipped horizontally, with a camera on/off button and permission-error handling.
- **Dashboard**: greeting, live clock, date, weather, upcoming activities and reminders around the edges.
- **Navigation**: Home, Weather, Calendar, News, Reminders. Sections open as a panel over the camera; the X or Home button closes it.
- **Voice input** (mic button): say a command and see what was heard.
- **Voice output**: the mirror speaks replies. The Read button reads the current section; it turns into Stop while speaking.

The mirror greets you on your first tap (browsers block speech before a user gesture).

## Voice commands

| Say | Result |
|---|---|
| "Go home" / "Go back" | Opens Home |
| "Show weather" | Opens Weather and reads it |
| "Show calendar" | Opens Calendar and announces upcoming activities |
| "Show news" | Opens News and reads the headlines |
| "Show reminders" | Opens Reminders and reads them |
| "What time is it?" | Speaks the current time |

Matching is keyword-based, so natural variations like "what's the weather?" also work. Unrecognised commands show an error message.

## Structure

```
src/
  components/
    CameraMirror.jsx   camera feed + mirror flip + errors
    Home.jsx           greeting/clock and corner widgets
    Weather.jsx  Calendar.jsx  News.jsx  Reminders.jsx
    Navigation.jsx     section buttons
    VoiceControl.jsx   mic button, SpeechRecognition, status
  App.jsx              state, sample data, speech output, voice commands
  main.jsx
  index.css
```

Sample data (weather, activities, news, reminders) lives at the top of `src/App.jsx`.

## Test checklist

1. Camera shows a mirrored live reflection; the camera button turns it off and on.
2. The clock updates every second.
3. All five navigation buttons open the right content; X returns Home.
4. Say each voice command and confirm the action and spoken reply.
5. The Stop button silences speech.
6. Resize the window or use device emulation to check small screens.
