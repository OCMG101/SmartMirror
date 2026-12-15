import { Sun, Droplets, Thermometer } from 'lucide-react'

export default function Weather({ weather }) {
  return (
    <div>
      <div className="weather-main">
        <Sun size={52} className="accent" aria-hidden="true" />
        <p className="weather-temp">{weather.temp}°C</p>
      </div>
      <ul className="stats">
        <li>
          <span>
            <Thermometer size={16} aria-hidden="true" /> Condition
          </span>
          <b>{weather.condition}</b>
        </li>
        <li>
          <span>
            <Droplets size={16} aria-hidden="true" /> Humidity
          </span>
          <b>{weather.humidity}%</b>
        </li>
      </ul>
    </div>
  )
}
