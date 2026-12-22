# Continuous playing · experiment notes

## Question

Can the instrument find the next opening while the camera keeps running? The previous session report used eleven cuts I made by hand. A live player needs to decide when to keep the current score, when to wait and when to let go of the title.

## Protocol

- Pass one ordered stream of 10 Hz observations into the follower. Each observation contains relative fingertip positions, image motion and a microphone peak. Pass no clip boundaries, labels, score positions or future frames.
- Keep the original four reference performances and the existing cautious title rule. Exclude the new title-only examples. An unfamiliar piece should be allowed to finish without a prediction.
- Treat missing hand landmarks as a possible change of piece. Treat reduced motion with both hands still present as a possible pause. Keep these decisions separate.
- Compare emitted events with annotations only after the replay ends. Count missed and extra segments, correct titles, false titles and abstentions. Report time to a decision and the delay before stopping and resuming in the Bach pause.
- Compare score time to the manually reviewed timeline only after a title has been selected. Report coverage along with error. A score position is an estimate, even when the title is right.

## Scope

The 379-second recording has already been inspected for development. It contains one pianist in one setting. The exercise tests the software on a continuous stream. A new performance remains necessary for independent evaluation. The contact detector and its separate evaluation are outside this experiment.
