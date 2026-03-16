import React, { useState, useEffect } from 'react'
import './Weather.css'

const getWeatherEmoji = (code) => {
  if (code >= 0 && code <= 1) return '☀️'
  if (code === 2) return '⛅'
  if (code === 3) return '☁️'
  if (code >= 45 && code <= 48) return '🌫️'
  if (code === 51 || code === 53 || code === 55) return '🌦️'
  if (code === 61 || code === 63 || code === 65 || code === 80 || code === 81 || code === 82) return '🌧️'
  if (code === 71 || code === 73 || code === 75 || code === 77 || code === 85 || code === 86) return '❄️'
  if (code === 95 || code === 96 || code === 99) return '⛈️'
  return '🌈'
}

export const Weather = () => {
  const [city, setCity] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [weather, setWeather] = useState(null)

  useEffect(() => {
    const lastCity = localStorage.getItem('weather-last-city')
    if (lastCity) {
      setCity(lastCity)
      fetchWeather(lastCity)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fetchWeather = async (overrideCity) => {
    const targetCity = (overrideCity ?? city).trim()
    if (!targetCity) {
      setError('Zəhmət olmasa şəhərin adını daxil edin.')
      return
    }

    setLoading(true)
    setError('')
    setWeather(null)

    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(targetCity)}&count=1`
      )
      const geoData = await geoRes.json()

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error('Şəhər tapılmadı.')
      }

      const { latitude, longitude, name, country, timezone } = geoData.results[0]

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=${encodeURIComponent(timezone)}`
      )
      const weatherData = await weatherRes.json()

      setWeather({
        city: `${name}, ${country}`,
        timezone,
        current: weatherData.current_weather,
        daily: weatherData.daily,
      })

      setCity(name)
      localStorage.setItem('weather-last-city', name)
    } catch (err) {
      setError(err.message || 'Hava proqnozu alınmadı.')
    } finally {
      setLoading(false)
    }
  }


  return (
    <div className="weather-container">
      <h1>Hava Proqnozu</h1>

      <div className="search-row">
        <input
          type="text"
          placeholder="Şəhər adı daxil edin (məs: Bakı)"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && fetchWeather()}
        />
        <button onClick={fetchWeather} disabled={loading}>
          {loading ? 'Yüklənir...' : 'Axtar'}
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {weather && (
        <div className="weather-card">
          <h2>{weather.city}</h2>
          <p>{weather.timezone}</p>

          <div className="current-weather">
            <h3>İndiki Hava {getWeatherEmoji(weather.current.weathercode)} </h3>
            <p className="current-temp">{weather.current.temperature}°C</p>
            <p>Külək: {weather.current.windspeed} km/s</p>
            <p>Çəkiş: {weather.current.winddirection}°</p>
          </div>

          {weather.daily && (
            <div className="daily-weather">
              <h3>Gündəlik Proqnoz</h3>
              <div className="daily-grid">
                {weather.daily.time.map((date, idx) => (
                  <div key={date} className="daily-item">
                    <strong>{date}</strong>
                    <p>Max: {weather.daily.temperature_2m_max[idx]}°C</p>
                    <p>Min: {weather.daily.temperature_2m_min[idx]}°C</p>
                    <p>Yağış: {weather.daily.precipitation_sum[idx]} mm</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

