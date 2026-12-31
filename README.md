# Weather music

A browser toy that turns a city's weather into ambient music. Temperature sets
the harmony, wind drives the melody, rain adds droplets or snow bells, and
cloud cover sets the arp. A drawn skyline reacts to every note.

## Run it

Open <https://lpagani.github.io/weather-music/> and press **Play**.

To run your own copy, download the whole folder and open `index.html` in a
browser. There is nothing to install.

## Status

Prototype. It plays live weather for eleven cities and for any other city you
search for. If live weather can't be loaded, the eleven cities fall back to a
snapshot from the morning of 30 December 2026, and the page says so. What comes
next is in [the roadmap](docs/roadmap.md).

## Credits

- Weather: [Open-Meteo.com](https://open-meteo.com/), CC BY 4.0. Its free API is
  for non-commercial use.
- City search: Open-Meteo, with location data from
  [GeoNames](https://www.geonames.org/)
- Coastlines: Natural Earth (public domain), through the `world-atlas` package
- Tokyo snapshot: 気象データ提供：株式会社ウェザーニューズ
