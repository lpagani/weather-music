# Roadmap

## First: live weather

- Fetch current temperature, wind gusts and precipitation from Open-Meteo.
- Search for any city with its geocoding API, keeping the eight on the map.
- Use a neutral skyline for cities that have no landmark.
- Give each new city a stable key derived from its location.
- Show when the weather was observed. Fall back clearly if loading fails.
- Credit Open-Meteo (CC BY 4.0). Its free API is for non-commercial use.

## Then

- Split `index.html` into sound, picture, weather and controls.
- Show the chords, for example as windows lighting up or a glow in the sky.
- Blend moods so that each degree matters, not only the three thresholds.
- Publish it as a website.

## Later ideas

- Let a Home Assistant installation play the music from its own sensors. This
  must run at home, not in the public page.
