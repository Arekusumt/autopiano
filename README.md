# AutoPiano · Bach or Liszt?

[![checks](https://github.com/Arekusumt/autopiano/actions/workflows/checks.yml/badge.svg)](https://github.com/Arekusumt/autopiano/actions/workflows/checks.yml)

**I played two pieces on a bare table. Can you recognise them before the piano comes in?**

[![An overhead view of my fingers playing on a table. The animation shows the taps turning into a recognised piece, falling notes and a moving score.](media/recognition.gif)](https://arekusumt.github.io/autopiano/)

**[▶ Watch the 31-second film with sound](https://arekusumt.github.io/autopiano/)** &nbsp; · &nbsp; **[Run the recogniser in your browser](https://arekusumt.github.io/autopiano/#experiment)** &nbsp; · &nbsp; [Download the film](https://raw.githubusercontent.com/Arekusumt/autopiano/main/media/AutoPiano.mp4)

I’m [Àlex Martos Teixidó](https://github.com/Arekusumt), a professional pianist studying Mathematics and Physics Engineering. When I practise away from a piano, my hands still know where the next phrase goes. I wanted to find out how much of that music a camera could recover.

## Latest results

**[New experiment · Which of these touches are notes?](research/contact/README.md)** From above, a finger that rests, hovers or plays looks much the same, so the instrument sometimes plays notes I never meant. A new detector, proposed and written by Claude Code under my direction, weighs the picture against the sound. In eleven recorded excerpts that neither detector had been tuned on, **it found 1,216 of 1,273 attacks (the starts of notes or chords) and added 52 false ones. The current detector found 1,054 and added 513**, or 943 and 9 when it also demands a knock. While I play in a quiet room the microphone alone still does slightly better, and the new detector has not been played live yet. [Try both in your browser](https://arekusumt.github.io/autopiano/research/contact/).

**[Development log · A pause in Bach, a false match in Chopin](DEVELOPMENT.md#session-02--what-happens-when-i-stop-playing)** — I tried eleven excerpts in a new recording. One Chopin étude fooled the matcher. Requiring better evidence helped, at the cost of a slower decision. The log includes timings, failure cases and the first tests of finger contact.

## Listen for the difference

In Bach, watch the small repeating pattern of the right hand. In Liszt, watch how far the left hand travels between the bass and the inner voice. In the short film you hear the table first. The piano enters when the recogniser has made a decision.

| Performance | Score excerpt | Full performances with piano |
|---|---|---|
| J. S. Bach · Prelude in C major, BWV 846 | Bars 1–11 | [Take 1](https://arekusumt.github.io/autopiano/#bach1) · [Take 2](https://arekusumt.github.io/autopiano/#bach2) |
| Franz Liszt · *Liebestraum* No. 3, S. 541/3 | Pickup and bars 1–12 | [Take 1](https://arekusumt.github.io/autopiano/#liszt1) · [Take 2](https://arekusumt.github.io/autopiano/#liszt2) |

## What the camera can tell us

There are no keys, and a tap on wood has no reliable pitch. I split the problem into two questions. **Which piece fits this movement? Where are we in its score?** Once those are known, the score supplies the pitches and the performance gives them timing and weight.

| Stage | Design decision | Inspect |
|---|---|---|
| Capture | Sample two hands at 10 Hz. Measure fingertips relative to the palms, movement across 12 regions and the strength of the taps. | [Feature extraction and matching](src/matcher.js) |
| Identify | Compare the opening with reference performances using dynamic time warping. A pianist can stretch a phrase and still reach the same musical destination. | [Decision loop](src/follow.js) |
| Follow | Read the matching position on a time map for the reference. Require three clear wins before displaying a title. | [Four feature sequences](src/features.js) |
| Reconstruct | Use the score for pitch, align attacks to the recording and shape the sound with sampled piano, dynamics and simulated pedal. | [Score events](src/scores.js) · [Production notes](METHOD.md) |

The public experiment runs the matcher on captured features in your browser. The videos are edited renders. Their score cursors and piano tracks benefit from manual timing anchors and offline processing. This repository includes the recognition code, four feature sequences, scores, tests and films. The full recording studio and source footage remain separate.

## A small, reproducible result

I recorded each opening twice and excluded the query itself on every run. Each comparison used three references, including the other performance of the correct piece. The numbers below are **seconds of recorded input until a decision**, including preparation. They are independent of the computer’s execution speed. The short film trims the lead-in.

| Recording in the demo | Piece identified | With taps | Motion only |
|---|---|---:|---:|
| A · Bach 2 | Bach | 6.0 s | 6.0 s |
| B · Liszt 1 | Liszt | 5.7 s | 5.7 s |
| C · Bach 1 | Bach | 7.5 s | 7.5 s |
| D · Liszt 2 | Liszt | 5.7 s | 5.7 s |

**All four takes matched.** Removing tap intensity changed the distances while leaving the decisions and their timing unchanged. That makes the visual signal worth investigating further. Four recordings of one pianist, in one setup, with parameters tuned on those recordings, cannot establish performance on new players or unfamiliar pieces.

The [next experiment](DEVELOPMENT.md#session-02--what-happens-when-i-stop-playing) added unfamiliar music and improvisation. Testing with a different pianist is still open.

## Reproduce the result

Run the checks with a recent Node.js release. No packages, credentials or model downloads are required.

```sh
git clone https://github.com/Arekusumt/autopiano.git
cd autopiano
node test/run.mjs
```

To inspect the site locally, run `python -m http.server 8000 --bind 127.0.0.1` from the repository root and open [localhost](http://127.0.0.1:8000/). The [test runner](test/run.mjs) verifies the four decisions in both modes and checks that every query is excluded from its own reference bank.

## My contribution

I conceived the instrument, selected and performed the repertoire, defined the musical behaviour and directed the experiments. I used AI coding tools to implement, debug and test the software. My central design choice was to handle piece recognition, score position and expressive sound as separate problems, so each could be tested on its own.

[Technical notes](METHOD.md) · [Music, sample licences and credits](CREDITS.md) · [More of my work](https://github.com/Arekusumt)

