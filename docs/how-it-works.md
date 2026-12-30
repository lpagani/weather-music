# How it works

State lives in `S` in `index.html`: city, temperature `t` (°C), wind `w` (m/s),
rain `r` (mm/h), volume and the layer switches.

## Harmony (temperature)

`MOODS` holds four moods, each with a scale and a loop of four chords, written
as semitones from the city's key note.

| Temperature | Mood | Scale |
|---|---|---|
| Below -8 | Frozen and bare | minor 7th arpeggio |
| -8 to 5 | Cool and wistful | Dorian, without its 4th |
| 6 to 15 | Mild and open | major pentatonic |
| 16 and up | Warm and luminous | Lydian |

Temperature also opens a low-pass filter, so warmer is brighter. Changing mood
or key brings the next chord forward to about 0.3 s from now.

## Melody (wind)

A random walk over two octaves of the scale. Wind sets the largest step, the gap
between notes, their length and their stereo width. `swell(t)` is a slow gust
from -1 to 1. When "Gusts play the melody" is on, a gust shortens the gaps,
pulls the walk upwards and raises the volume. A lull does the opposite.

## Rain

Droplets at random intervals, more often in heavier rain. Below 1 °C they become
longer, softer bells and the picture shows snow.

## Picture

`draw` repaints the canvas from back to front. Melody notes make pink rings:
left to right is stereo position, and further away is higher pitch. White rings
are droplets at random positions. `MARK` holds one landmark function per city.
