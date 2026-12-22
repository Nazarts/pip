# Pip 0.3 · Playground

Select **Playground** in the header after opening or importing a checkpoint. This guide covers the original language and action course.

## Run the trained learner

Extract the ZIP and use a terminal in the PipLab folder.

```sh
python3 run.py
```

On Windows use `py run.py`. Python 3.10+ and a modern browser are enough. The launcher opens [the sandbox](http://127.0.0.1:8765) on your computer. Keep the terminal open. If needed use `--port 8770` or `--no-browser`. No pip install is required for the app.

The live state.json contains the trained student, paused at step 90. Use **Give a command** and try these requests before shuffling.

- `lift yellow ball then slide red cube`
- `збільш синій конус потім підніми жовтий м’яч`
- `grow middle`
- `lift м’яч then slide cube`
- `left` should trigger a request for clarification because two toys are on the left.

The trained HTML also runs directly from a file. Open **Pip_trained.html** to try the graduate or **Pip.html** for a new learner. Each HTML file uses separate browser storage, which can be lost if you clear data, move the file or use a private window. Export checkpoints to keep them.

## See discovery in three demonstrations

For a second, empty learner run `python3 run.py --state newborn.json --port 8770`. Alternatively, import training/round-000.json. Use **Step** six times. The tutor shows a blue ball, a blue cone on the other side and a yellow ball. Motor experiments and a recall check are interleaved. In **What Pip noticed**, the possible meanings narrow as each word recurs. The student can abstain when several meanings still fit.

To try invented words, use **Arrange** and **Teach a phrase**. Leave the motion control on Still.

| Toy | Position | Phrase | Expected inference |
| --- | --- | --- | --- |
| Blue ball | Lower left | dax wug | Both ambiguous |
| Blue cube | Upper right | flim dax | dax follows the color |
| Yellow ball | Middle | wug zed | wug follows the outline |

Shuffle and ask for `wug`. To teach an action, demonstrate Lift with `hop` on a blue cube on the left and repeat Lift with `hop` on a yellow ball on the right. Afterward try `hop wug`. The motion selector performs the example. It does not assign any token to a category. Change irrelevant properties across examples. Repeating the exact same event does not disambiguate it.

## Course

Click the course progress bar to view all lessons for the chosen language. Use **Settings** to switch languages. **Start learning** advances automatically. When all 30 demonstrations are done, the loop continues recall checks until paused. **Practice** on a completed course runs additional checks. The automatic course has four parts.

| Part | Demonstrations per language | Purpose |
| --- | ---: | --- |
| Shared properties | 10 | Separate paint from outline by contrasting examples |
| Movements | 9 | Match three verbs to observed displacements and scale changes |
| Positions | 9 | Find left, middle and right across different toys |
| Two-step requests | 2 | Infer a connector from a narration paired with two clauses |

The supplied run started empty. It used the built-in tutor for 45 steps in English, then changed to Ukrainian for 45 steps. The 90 steps included 60 demonstrations, 3 exploratory motor trials and 27 internal checks. The 34 learned tokens include 16 sensory or action words and one connector per language. This is a vocabulary of 17 meanings expressed in two languages.

## Results

The developer test runs in Chromium, stops at eight checkpoints and checks that reloading restores the student's memory in paused mode. Scores are computed externally without updating the student. Each language receives 100 scored cases.

| Step | Examples | Resolved words | English | Ukrainian |
| ---: | ---: | ---: | ---: | ---: |
| 0 | 0 | 0 | 0 | 0 |
| 1 | 1 | 0 | 0 | 0 |
| 3 | 2 | 1 | 0 | 0 |
| 6 | 3 | 2 | 0 | 0 |
| 17 | 11 | 9 | 8 | 0 |
| 30 | 21 | 13 | 40 | 0 |
| 45 | 30 | 17 | 100 | 0 |
| 90 | 60 | 34 | 100 | 100 |

- 10 descriptions with reversed word order. Each target pairing is held out from teaching.
- 30 commands using the same ten pairings and three actions. Every target competes against one toy with the same color and another with the same outline.
- 30 position requests with three identical toys at different horizontal coordinates.
- 30 sequences combining a held-out request and a second action on a specified position. Both targets, both motors and the ordering must be correct.

**Test Pip → Run all 60** runs the 30 distractor commands per language directly. Results for the full suite are in training/results.json. The cases are correlated combinations in one synthetic environment. Their accuracy does not estimate performance on photos, uncontrolled scenes or natural conversation.

## What is learned

The simulator supplies segmented transparent crops, horizontal coordinates and action deltas. A fixed encoder extracts 144 normalized opacity values and three mean RGB values. Calibration uses ten unlabeled image transitions and one position-only transition. It joins sensor dimensions that change together beyond a threshold, giving the model groups of co-varying measurements. These groupings are learned under deliberately controlled changes. The user interface assigns readable labels afterward.

Every token in a phrase initially has a candidate prototype for each observed group and, when applicable, a motion hypothesis. Later examples remove candidates whose RMS distance exceeds 0.10 and update the means of surviving candidates. An empty intersection rejects the whole lesson. One surviving candidate is considered resolved. Correlated examples can still mislead the model. Use **Memory → Forget** to correct one word. Forgetting schedules its automatic lessons again.

The learner compares all resolved visual and spatial constraints to each object. It rejects unknown words, ambiguous matches and contradictory instructions. It learns the connecting token from two explicitly segmented actions. The overall two-clause grammar, three available motors and feature sensors are programmed. Each token has one role. Exact Ukrainian word forms are used without grammatical inflection. The fixed dictionary lives in the tutor. The student receives no color, shape or motion category tag on a word.

## Saving and resuming

**Stop & save** pauses the loop. Wait for **Saved to disk** before closing the launcher. The launcher updates state.json using atomic file replacement. To prevent stale writes, use one tab per state file and one launcher per file. Stop the server with Ctrl+C. Open it again with the same command to resume. The **Memory** panel supports JSON import, export, forgetting words and starting fresh. Importing a v0.1 state converts its labeled prototypes to fixed prior associations and resets course progress. Keep a backup of any old state before importing it.

A checkpoint stores sensor groups, possible meanings and their means, counts, discovered connectors, motor observations, test history, scene, random seed, tutor settings and course progress. The log holds 120 events. Animations and pending requests are transient. Intervening while two actions are playing cancels the second if it has not started.

## Optional teacher and development

The default tutor is deterministic. No LLM was used in the scored training. To request local LLM planning, launch with Python, start local Ollama at 127.0.0.1 port 11434, select Ollama in Settings and enter an installed model. Start with an unfinished course. The adapter sends tutor phrases and unresolved counts, requesting a lesson order within the current chapter. Simulator examples and scoring remain independent. Use the built-in tutor if a local model is unavailable. No model weights are included. Live Ollama inference was not tested.

- **model.js** contains sensing, grouping, word learning and interpretation.
- **curriculum.js** contains the contrast generator, lessons and internal tests.
- **challenges.js** implements the distractor cases and test panel.
- **art.js**, **app.js** and **index.in** contain the toy renderer and interactive controls.
- **run.py** handles local state and the teacher adapter. Run `python3 build.py` after edits to regenerate both HTML editions.
- **training/** contains immutable reference snapshots. Import a round through Memory to continue from it.

Optional developer verification requires Playwright. Set CHROMIUM to an existing executable or install the Playwright browser.

```sh
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install playwright
python3 -m playwright install chromium
python3 train_test.py reproduced
python3 smoke_test.py
```

Compare reproduced/results.json with training/results.json. Timestamps and browser rasterization may vary. Pass a v0.1 JSON path as an extra argument to smoke_test.py to exercise migration.
