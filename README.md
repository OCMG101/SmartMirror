# Smart Mirror

A smart mirror web app built with React, Vite, JavaScript and CSS. It shows your reflection through the device camera, overlays everyday information, and supports tap and voice interaction. There is no backend or database. Weather and news are fetched live from free public services, with sample data as a fallback.

## Run

```bash
npm install
npm run dev
```

Open the local URL Vite prints (e.g. `http://localhost:5173`) and allow camera, microphone and location access when asked.

> Camera, microphone and location only work on `localhost` or over HTTPS. For a phone on your network, serve the app over HTTPS (e.g. a tunnel such as `ngrok`).

Production build: `npm run build` then `npm run preview`.

## Browser support

Use **Chrome** or **Edge**.

- **Voice input** needs Google's or Microsoft's online speech service. It does **not** work in **Brave** (you get a "network" error), and Firefox has no `SpeechRecognition`. In those browsers the app shows a message and the rest still works.
- **Voice quality:** the mirror picks a female English voice. Edge has the most natural ones ("Aria", "Jenny", etc. marked *Natural*). Brave only offers your OS voices.
- **Location:** Brave blocks Google's location service by default, so weather may stay on sample data there.

## Features

- **Mirror:** live `getUserMedia` camera, flipped horizontally, with a camera on/off button and permission-error handling.
- **Dashboard:** greeting, live clock, date, weather with location, upcoming activities and reminders around the edges.
- **Navigation:** Home, Weather, Calendar, News, Reminders. Sections open as a panel over the camera; the X or Home button closes it.
- **Live weather and location:** the device location gives temperature, humidity, condition and the place name. It refreshes every 30 minutes.
- **Live Kenyan news:** the latest 3 Capital FM headlines, refreshed every 15 minutes.
- **Voice input** (mic button): say a command and see what was heard.
- **Voice output:** the mirror speaks replies. The Read button reads the current section aloud and turns into Stop while speaking.
- **Editable reminders and calendar by voice**, saved in the browser.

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
| "Add reminder call the bank" / "Remind me to buy milk" | Adds a reminder (newest first) |
| "Add meeting with Sam at 3 PM" / "Schedule gym at 6:30 PM" | Adds a calendar activity for today |
| "Move gym to 7 PM" / "Reschedule dinner to 8:30 PM" | Changes an activity's time |

Notes:
- Matching is keyword-based, so variations like "what's the weather?" also work. Unrecognised commands show an error message.
- Times need **AM or PM**. Without it the mirror asks you to include it.
- Activities are found by partial name: "gym" matches "Gym session". If nothing or more than one activity matches, the mirror says so and changes nothing.
- The calendar covers **today only** (no dates).

## Data and storage

- **Reminders and calendar events** are saved in the browser's `localStorage` (keys `reminders` and `events`). To restore the sample data, run `localStorage.removeItem('reminders')` and/or `localStorage.removeItem('events')` in the browser console, then reload.
- **External services** (no API keys needed):
  - [Open-Meteo](https://open-meteo.com) for weather.
  - [BigDataCloud](https://www.bigdatacloud.net) for the place name from coordinates.
  - [rss2json](https://rss2json.com) to read the Capital FM RSS feed from the browser. The free tier has rate limits.
- If location is denied or a service fails, the app keeps the sample weather and news.

## Customising

All near the top of `src/App.jsx`:
- `DEFAULT_EVENTS`, `REMINDERS`, `NEWS` and `WEATHER`: sample/fallback data.
- `NEWS_FEED`: the RSS feed URL for news.
- `VOICE_PREFERENCES`: the order of preferred voices. Run `speechSynthesis.getVoices().map(v => v.name)` in the console to see what you have.

## Structure

```
src/
  components/
    CameraMirror.jsx   camera feed + mirror flip + errors
    Home.jsx           greeting/clock and corner widgets
    Weather.jsx  Calendar.jsx  News.jsx  Reminders.jsx
    Navigation.jsx     section buttons
    VoiceControl.jsx   mic button, SpeechRecognition, status
  App.jsx              state, data fetching, speech output, voice commands
  main.jsx
  index.css
```

## Test checklist

1. Camera shows a mirrored live reflection; the camera button turns it off and on.
2. The clock updates every second.
3. All five navigation buttons open the right content; X returns Home.
4. Allow location: the weather and place name update; deny it: sample weather stays.
5. The News panel shows current headlines.
6. Say each voice command and confirm the action and spoken reply, including adding a reminder, adding an activity and moving an activity.
7. Refresh the page: added reminders and activities are still there.
8. The Stop button silences speech.
9. Resize the window or use device emulation to check small screens.
