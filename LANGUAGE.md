# Pip 0.4 · Language, memory and a pen

Open **Pip_trained.html** in a recent browser. The standalone download **Pip_04.html** contains the same code and trained memory. No installation or network is required. Use **Memory → Export JSON** before moving the file or clearing browser data.

For automatic saving to disk on Linux, run these commands in the folder containing the ZIP.

```sh
unzip PipLab_04.zip
cd PipLab
python3 run.py
```

On Windows, extract the ZIP, open a terminal inside PipLab and use `py run.py`. The launcher uses Python 3.10+ and the standard library. It opens [Pip](http://127.0.0.1:8765) on the local machine. Use one tab per checkpoint. Wait for **Saved to disk** before pressing Ctrl+C in the terminal. Restart the same way to resume. The Playground training loop has **Stop & save**. Other edits save automatically.

## First experiment

The trained checkpoint opens on a blue square. Stay in **Language** for this experiment.

| Sentence | Expected effect |
| --- | --- |
| Is it a square? | Test the image and reply. The example count stays unchanged. |
| It is a square. | Verify the claim and store one linked visual example. An identical example is stored only once. |
| Draw a purple circle. | Take a fresh sheet and trace 64 short segments. |
| It is a square. | Report the failed measurement. Preserve the circle and the example gallery. |
| A nelo is a rectangle with equal sides. | Store a definition while leaving the circle in view. |
| Draw a green nelo. | Use the new definition and the previously learned color. |
| Is every nelo a square? | Compare inherited constraints. |
| Create a file named hello.txt containing Hello, Pip! | Add a text file under **Files**. |
| Say Hello! | Send a message to the output channel. |

The board holds one current object. “It” and “this” refer to that object. **History** shows the latest 16 turns. A question leaves the example gallery and definitions unchanged. Like other sentences, it is recorded in History.

## Separate the goal from the movement

1. Select **Lessons → Forget pen skill**. Confirm the removal. Ask whether the displayed object matches its name. Recognition still works.
2. Request `Draw a circle.` Pip can identify the command, but it cannot move the pen.
3. Choose **Teach Pip → Pen demonstration**. Inspect the line, zigzag and their messages. Try changing a movement coordinate without changing the target dot. The inconsistent demonstration should fail.
4. Close and reopen the demonstration for the original examples. Press **Learn from examples**. Try the circle request again. Use **View JSON** and **Replay pen** to inspect the result.
5. In **Teach Pip → Sentence pattern**, choose the drawing effect and enter `Etch a triangle.` and `Etch a rectangle.` Try `Etch a circle.` The new verb reuses the existing pen skill. Inspect or remove a pattern in **Lessons → Patterns**.

To teach Pip by sight, open **Concepts** and use **Sketch** or **Image** with a single filled convex shape on a white or transparent background. Choose **Teach from image**, replace “new shape” with a name such as “fin”, edit the rule and approve it. In **Language**, request `Draw a green fin.` A stored matching example preserves characteristic proportions. `Copy this.` traces the current outline directly.

## How the layers connect

- **language.js** aligns two example sentences with a teacher-selected role. It keeps the common prefix and suffix and makes the changing words an argument. Literal requests without arguments use one example. At inference the most specific matching pattern wins. Unknown or ambiguous requests can trigger clarification. The teacher supplies the role inventory. Definitions, mathematical questions, article handling and argument resolution use programmed grammar.
- **concepts.js** holds names, inheritance and measurable rules. **visual.js** produces an imagined target from those rules or measures a saved example. The new round-shape lesson uses a constant radius. Radial sampling, polygon construction and pixel measurement are programmed geometry. The circle is approximated by 64 points.
- **language.js → learnHand** searches 24 candidate policies covering direction, coordinate order, pen timing and contact signals. It retains a unique match to the two demonstrated sequences and checks whether those commands leave marks along the intended path. The examples have two and four points. No closed shape appears in them. The general idea of iterating over a path is supplied by the program.
- **output.js → runTurn** chooses a known contour or generates a visual target. It orders the boundary points and returns to the first point to close the outline. This planning step is programmed. The fitted policy converts the route into pen messages.
- **output.js → operatePen** receives only coordinates, contact operations and ink. It cannot look up a concept. **readSheet** flood-fills the exterior of the pen raster, measures the enclosed pixels and checks the result before replacing the board. A failed check preserves the previous board. Playback interpolates the recorded points. The **Concepts** editor retains its direct geometry preview for experiments outside the pen task.
- **storage.js** packs shared sensory prototypes. The saved state includes the original bilingual learner, concepts, examples, output skills, recent turns, board and sandbox files. The trained snapshot is 24,336 bytes in compact UTF-8 JSON. This is the size on disk.

## Output API

The local JavaScript driver interprets a small fixed vocabulary. Each command below is a separate array.

```json
[
  ["sheet", [67, 137, 237]],
  ["move", 100, 235],
  ["down"],
  ["move", 470, 110],
  ["up"],
  ["say", "I drew a line."]
]
```

A fresh sheet sets the ink. Positions refer to a 640 × 380 working canvas. The pen only understands move, down and up. Additional outputs include link and define with a concept ID, create with a filename and body, and say with text. The visible stream also exposes a completed turn to local JavaScript. For example, open the browser developer console and register a listener.

```js
window.addEventListener('pip:output', event => {
  const { text, role, ok, out, reply } = event.detail
  console.log({ text, role, ok, out, reply })
})
```

Events are observational. Replaying the animation and loading a checkpoint do not reissue commands. A failed turn can contain an attempted path. The output channel has no shell, arbitrary filesystem access or remote execution. The file lesson selects a field mapping for an existing create operation. It can create up to 30 simple .txt files inside the checkpoint, refuses paths and duplicate names, and supports explicit browser downloads. File bodies may also appear in recent history and exports. Keep secrets out of the sandbox.

## Scope and reproduction

This is a small symbolic learner with visual grounding and learning from demonstrations. Sentence learning is limited to demonstrated forms and typed arguments. It does not learn unrestricted grammar, infer an entirely new device protocol or discover geometry from scratch. Visual verification works on clean convex polygons with 3–8 corners and disks. Curved, tiny, noisy or concave inputs can fail. The language course runs locally without an LLM. The optional Ollama adapter is limited to the original Playground lesson ordering.

**Pip.html** starts with a blank learner. Use **Lessons → Teach all lessons** to train geometry and language. Color words require the Playground course. **Memory → Import** can load versions 0.1–0.4. Older states start without language lessons. Import replaces the entire active memory. Export a backup first. The launcher updates the chosen state file in place. To start separately use `python3 run.py --state newborn.json --port 8770` with an unused filename.

The **training** directory contains the old Playground rounds, the v0.3 geometry snapshot, the taught state before its first pen command in **before-output.json**, and the trained **language.json**. The included **state.json** starts as a copy of language.json. See [the geometry guide](CONCEPTS.md) and [the Playground guide](PLAYGROUND.md) for the earlier exercises.

Run `python3 build.py` after changing the templates, CSS, JavaScript or embedded training snapshot. The following optional developer tests use Playwright. Use new output directories to preserve the reference checkpoints. You may set CHROMIUM to a browser executable instead of installing Playwright's browser.

```sh
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install playwright
python3 -m playwright install chromium
python3 language_test.py reproduced-language
python3 geometry_test.py reproduced-geometry
python3 train_test.py reproduced-playground
python3 smoke_test.py
```

The language test checks role separation, an invalid demonstration, forgetting and relearning, a new verb and concept, 11 shape targets in five colors, an asymmetric PNG, a local output event, file downloads and restoration. Browser rasterization can affect measurements. The 55 shape checks share one renderer and differ by target and color. They measure behavior within this controlled sandbox.
