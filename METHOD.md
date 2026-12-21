# Following an invisible piano

The useful unit of comparison is a short sequence of gestures. A single hand shape can occur in either piece. Its order, speed and relation to the other hand provide much more evidence.

## What enters the recogniser

Each take stores one observation per 100 ms of the original media clock. The [data file](src/features.js) is a JavaScript assignment so the demo can load the arrays without a service. Each observation contains four fields.

| Field | Measurement |
|---|---|
| `p` | Horizontal and vertical separation between hands, followed by five 3D fingertip offsets per hand. The 32 values use palm width as a scale. An empty array indicates missing landmarks. |
| `b` | Twelve spatial bins of motion energy, square-root normalised from frame differences on a 96 × 54 luminance image. |
| `e` | Overall movement energy. |
| `a` | A scalar tap feature from the microphone. The visual-only experiment replaces it with zero on the query side. |

The browser diagram shows the ten fingertip offsets and their short trails on a common plane. The short bars below them show the twelve movement bins. The rays connect each tip to its reference point. They are a diagram of the measurements, not a reconstruction of every joint.

Each take also has a label, a public film identifier and a set of timing anchors. Only the observation prefix enters query preparation. Reference labels group the results by piece, and the reference anchors translate an aligned frame to a score position. The held-out take’s anchors never participate in its own decision.

## Why dynamic time warping

A note pattern may take longer in one performance than in another. At each step, the [matcher](src/matcher.js) compares frames using spatial movement and energy. When both frames have hand landmarks, it blends that evidence with finger offsets and hand separation. When both streams have a useful tap signal, the tap difference contributes 18% of the local cost.

The alignment starts at the beginning of each prepared sequence. It can finish partway through the reference. Insertion and deletion penalties discourage stretching a pause across a phrase. The search uses a bounded region of the alignment grid and keeps only two rows in memory. An extra term compares hand span over the opening when enough landmarks exist.

## Decision rule

1. Recompute the query from observations received so far. Skip windows with insufficient activity. Require at least 28 prepared observations.
2. Every three input frames, compare the query with the other three takes. Keep the lowest distance per piece.
3. Accept a clear win if the lower distance is below 0.36 and the gap exceeds the larger of 0.011 and 8.5% of the best distance.
4. Commit after three clear wins for the same piece on evaluated windows. The scores are distances. They are not probabilities.

The thresholds were chosen during development with these four recordings. This is a fixed-repertoire investigation. A rejection threshold can still produce false positives on an unseen work.

## From the score to the films

The two excerpts contain 176 Bach and 175 Liszt note events, with simultaneous notes counted separately. I wanted the pianist’s timing to survive the reconstruction, particularly the difference between a steady Bach figure and a singing Liszt line. For the films, half-bar landmarks were adjusted by hand, then individual subdivisions were refined with tap evidence. The piano rendering uses three sampled dynamic layers, note releases, simulated sustain and room resonance. The piano audio was produced offline.

The short film uses Bach take 2 and Liszt take 2. At the start of each excerpt the audio comes from the table. At the measured decision point it fades into the piano track. The full performances have piano from the opening note. The public browser experiment replays the recognition stage independently of the edited films.

## What would change my conclusion?

A stronger evaluation would hold out entire recording sessions and players, then include silence, unrelated gestures and unfamiliar repertoire. I would report failures to decide, wrong titles and false accepts alongside the distribution of decision times. For score following, I would mark independent beat times and measure absolute timing error and recovery after pauses. Pitch detection without a score is a separate experiment.

