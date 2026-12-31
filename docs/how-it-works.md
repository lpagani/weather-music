# How it works

| File | Holds |
|---|---|
| `index.html` | the page and its styles, shared helpers, cities, state, weather and controls |
| `sound.js` | everything you hear, as `Sound` |
| `visualization.js` | everything drawn on the canvas, as `Visualization` |
| `expert.js` | the Expert panel, with its own styles, only loaded at `?expert` |

They are plain scripts, not modules, so the page also works when `index.html` is
opened straight from a folder. The first script in `index.html` must run before
the two files, because they use its helpers and state. `Sound` never touches the
page. The picture asks `Sound.started()` for the notes that have just begun.

State lives in `S` in `index.html`: city, temperature `t` (°C), wind `w` (m/s),
rain `r` (mm/h), cloud cover `c` (%, or null without a reading), volume and the layer switches. `S.follow` is true while the sliders track the
city's weather, and `S.found` holds the cities added by search.

## Controls

Play, the city search, the map and the volume are always visible. The weather sliders,
the layer switches and the seasons are in "Advanced", a `details` element that
is closed when the page loads. Closing it doesn't change what plays.

A city is chosen on the map or with the search. Each dot on the map is a button
that also works by keyboard. The title shows the city that is playing, and the
line under the map adds the region and country of a searched city. The map shows
the eleven cities and the chosen searched city, if it lies within the map's edges.

## Voices and the Expert panel

`V` in `sound.js` holds the settings of the eight voices: bass, chords, melody
bells, arp, raindrops, snow bells, wind noise and rain hiss. Each voice has its
own filter, fader and reverb send. Where the weather drives a value, the setting
multiplies it, so the weather still has its effect. A final stage leaves
everything below 0.85 as it is and rounds off louder peaks to stay below 0.9.

The Expert panel is for tuning `V` by ear. `index.html` loads it only when the
address ends in `?expert`, so both addresses share all other code and the same
defaults. The main page neither links to it nor reads its saved settings. The
panel is closed when the page loads. It keeps changed settings in the browser's `localStorage`, and
"Copy settings" writes them as text. "Solo" isn't a setting and isn't kept. To
make settings permanent, put them in `V`. To remove the panel, delete
`expert.js` and its line in `index.html`, then `solo` in `sound.js`.

## Weather

Picking a city calls `load`, which asks Open-Meteo for its current temperature,
wind gusts, precipitation and cloud cover. Precipitation covers the last `interval` seconds,
so it is scaled to mm/h. `home` rounds and clamps the values to the sliders, and
`report` writes the line that shows the exact values and their local time.

- The sliders stay where they are until the weather arrives.
- Moving a slider or choosing a season stops the tracking. "Live weather"
  starts it again.
- While the weather is set by hand, a line under the city says that it isn't live,
  with a button that goes back. It shows even when "Advanced" is closed.
- The chosen city reloads every 15 minutes. A change can be heard if the
  sliders are tracking it.
- Weather older than 75 minutes is no longer called live.
- If loading fails, the eleven cities use the snapshot in `CITIES`, and the page
  says that it isn't live. The snapshot has no cloud cover. A searched city has no snapshot, so the sliders stay.

Search uses Open-Meteo's geocoding API. `keyOf` turns a new city's coordinates
into a key, so the same place always has the same one. A searched
city leaves the map when another is chosen, and has to be searched again.

## Harmony (temperature)

`MOODS` holds four moods, each with a loop of four chords, written as semitones
from the city's key note. The names below are for the key of C.

| Temperature | Mood | Chords | 3rd of the third chord |
|---|---|---|---|
| Below -8 | Frozen and bare | C5, A♭maj7, F5/C, Fm11 | A♭, from -14 A |
| -8 to 5 | Cool and wistful | E♭maj7, F/C, C7 without its 3rd, B♭6 | E♭, from -1 E |
| 6 to 15 | Mild and open | Cadd9, Am7, F5/C, Gsus4 | A♭, from 11 A |
| 16 and up | Warm and luminous | Cmaj9, D6/C, A7sus2, D | C, from 23 C♯ |

The third chord never has a 3rd. The melody and the arp supply it: minor in the
colder half of the mood's range, major from the temperature `major`. The melody
plays it at least once in each third chord. In the chord's last 1.5 s it avoids
the 3rd, which would ring into the next chord. A new 3rd is first heard the next
time the third chord starts.

`bells` holds the notes that fit each chord. The melody, the raindrops and the
snow bells choose from them, so they change notes together with the chord. A
bell note is never a semitone above a note of its chord, unless the chord has
that note too or it is the 3rd.

Temperature also opens a low-pass filter, so warmer is brighter. Changing mood
or key brings the next chord forward to about 0.3 s from now.

## Melody (wind)

A random walk over two octaves of the bell notes of the chord that is playing.
Wind sets the largest step, the gap between notes, their length and their stereo
width. `swell(t)` is a slow gust from -1 to 1. A gust shortens the gaps, pulls
the walk upwards and raises the volume. A lull does the opposite.

## Rain

Droplets at random intervals, more often in heavier rain. Below 1 °C they become
longer, softer bells and the picture shows snow.

## Arp (cloud cover)

An experiment. It climbs and descends the notes of the chord that is playing,
and starts again from its lowest note at each new chord. Its pace (a note every
0.27 s) and its timbre never change. Clear sky lets it climb two octaves. Cloud
narrows the range from both ends, to about one octave under full cloud. Warm chords and wind make the
other layers fuller, so the arp gets louder with both to stay audible, up to a
limit that keeps the peak down. `played` keeps the latest chords with their
start times, so the arp keeps to the chord that is sounding.

It plays in every fourth loop of the four chords: three loops without it, then
one with it. A chord lasts 7 to 12 s, shorter in strong wind, so it first comes
in after about 1.5 to 2.5 minutes. In the Expert panel, solo plays it in every loop.

Without a cloud reading the arp rests and the control says "No reading". That
happens with the snapshot, or when Open-Meteo leaves the value out. Moving the
"Cloud cover" slider starts it.

## Picture

`draw` repaints the canvas from back to front. Melody notes make pink rings:
left to right is stereo position, and further away is higher pitch. White rings
are droplets at random positions. Small yellow rings are arp notes, placed like
the melody's. Each arp note also lights three windows in the front row of
buildings for about a second, dark windows included. Higher notes light windows
further right. With reduced motion the windows stay steady. `MARK` holds one landmark function per
city, and `plain` draws a neutral skyline for all others.
