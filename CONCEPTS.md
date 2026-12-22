# Pip 0.3 · Learning from definitions and images

This is the original v0.3 geometry guide. Use the **Concepts** tab for these exercises and see README.md for v0.4 setup. Current v0.4 also supports disks. The older checkpoint sizes and course results below refer to v0.3.

Open **Pip_trained.html** directly for the trained sandbox. It runs locally in a modern browser. Use **Memory → Export JSON** to keep a portable copy. Browser storage can disappear after moving a file, clearing site data or closing a private window.

For automatic disk checkpoints on Linux, extract the archive and run the following commands from the directory containing the ZIP.

```sh
unzip PipLab_03.zip
cd PipLab
python3 run.py
```

Python 3.10+ is sufficient. On Windows, extract the folder and run `py run.py` inside PipLab. The launcher opens [Pip](http://127.0.0.1:8765) and updates **state.json** by atomic replacement. Keep the terminal open. Use one tab and one launcher per checkpoint. Geometry edits save automatically. **Stop & save** in Playground pauses training. Wait for **Saved to disk**, then use Ctrl+C in the terminal. Restart with the same command to resume.

## Try a word Pip has never seen

1. In **Concepts**, send `A nelo is a rectangle with equal sides.` Pip inherits the right angles and side count and draws an example.
2. Send `Draw a purple nelo`. The color comes from the bilingual Playground learner. Ask `What is this?` and look for both nelo and square.
3. Rotate it and drag one corner. The measurement panel lists the conditions that fail. Choose **Draw rule** to generate a clean example again. Changing the dropdown alone tests the current shape.
4. Ask `Is every nelo a square?` and `Is every rectangle a nelo?`. The answers follow from definitions even with a different shape on the board.
5. Ask `Area of a nelo with side 7`. The answer is 49 square units. Asking `What is the area?` instead measures the current drawing in square pixels.

The supplied checkpoint already knows square. To replay the original experiment, export your work, then import **training/before-geometry.json** via **Memory**. Open **Lessons** and teach the first four entries in order. Send `A square is a quadrilateral with four equal sides and four right angles.` The first square drawing is generated after the definition is stored. Use **Teach remaining lessons** to add the rest and link Ukrainian names. Try `Намалюй синій квадрат`.

## Teach in the other direction

Use **Sketch** to click successive corners around the boundary, then **Finish sketch**. Alternatively, use **Image** to import one dark, solid convex polygon on a white or transparent background. PNG, JPEG and WebP up to 8 MB are supported. The board reconstructs the detected outline. Uploaded files stay local.

- **Save example** links the measured outline and color to an existing matching concept. Open **Examples** to recall or remove it.
- **Teach from image** proposes a new rule. Replace “new shape” with a name. Remove accidental conditions before confirming. For example, a picture of a square fits both rectangle and rhombus. A single observation cannot tell which properties you intend to teach.
- **Add alias** gives an existing concept another name without duplicating its definition or examples.

## What connects the layers

**concepts.js** parses controlled English definitions into nodes with IDs, names, a parent, inherited constraints and a source. The primitive polygon and the meanings of side count, equality and right angles are programmed. Pip adds new combinations of these properties. It checks contradictions and rejects unsupported clauses. Concept relations use exact constraints. The regular polygon area formula is built in.

**visual.js** draws one possible polygon from the constraints and renders it into a separate 640 × 380 pixel buffer. The recognizer receives only pixels. It extracts the foreground, takes the convex hull, simplifies raster steps, and measures corners, edge lengths and angles. **studio.js** compares those measurements with each definition and displays the evidence. Saved examples contain a concept ID, vertices and RGB. Original images and temporary pixel buffers are excluded from checkpoints.

**model.js** learns word associations in the toy environment. **storage.js** shares compatible prototypes between known tutor translations after both words have resolved in the same sensor group and their RMS distance is at most 0.04. The language pairings are supplied by the course. Color prototypes connect this learner to geometry. The toy named cube is an appearance prototype, without a 3D model. See [the Playground guide](PLAYGROUND.md) for the full action course and optional Ollama lesson ordering.

## Scope and measurement

The geometry vocabulary supports a known parent plus properties joined with “and”. Use three to eight sides, equal sides, equal angles or right angles. Example sentences include `A septagon is a polygon with seven sides.` and `A tile is a quadrilateral with same size sides and 90 degree corners.` English and Ukrainian names work in drawing commands. Definitions require the supported English grammar. No LLM or neural image model is needed.

Visual equality allows a side spread of 5% of the longest side, right angles within 3° and equal angles within a 6° spread. Near-square rectangles can qualify. Measurements refer to the resized working image. Small, concave, curved, noisy, overlapping or very pale shapes can fail or be misread. There is no general photo or 3D recognition. The gallery stores up to 48 examples. The concept store holds up to 128 nodes with up to 12 names each.

The original bilingual Playground brain took 14,713 bytes in compact JSON. The 34 raw UTF-8 names accounted for 291 bytes. Sharing compatible sensory prototypes reduced this brain section to 8,865 bytes. The shipped compact checkpoint including studio, history and both courses is 20,728 bytes. These figures measure serialized storage. Browser RAM and computation costs are separate.

## Checkpoints and verification

- **training/geometry.json** is the original trained v0.3 snapshot. **state.json** starts as its copy. The portable trained file embeds this snapshot.
- **training/round-*.json** are reference v0.2 snapshots. The app can import v0.1 and v0.2 via **Memory → Import**. Import replaces both labs. Back up the active state first. Opening an older file directly with `--state` will upgrade it in place.
- **Pip.html** starts a blank learner in separate browser storage. For a new disk-backed learner, use `python3 run.py --state newborn.json --port 8770` with an unused filename.
- **training/geometry-results.json** reports 300 successful generation and pixel checks across ten rules and 30 rotations each. The separate **Test Pip** exam uses independently constructed corners for 24 quadrilaterals, scored against four concepts. All 24 passed. The tests use clean synthetic shapes. **training/results.json** contains Playground scores, reproduced at 200/200 in v0.3.
- **build.py** rebuilds both HTML files from the JS, CSS and template sources. Only developer tests require Playwright. Use a fresh output folder to preserve training snapshots.

```sh
python3 build.py
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install playwright
python3 -m playwright install chromium
python3 geometry_test.py reproduced-geometry
python3 train_test.py reproduced-playground
python3 smoke_test.py
```

Set CHROMIUM to a local Chromium executable to reuse it. Geometry testing starts from the archived bilingual checkpoint. Pass a second argument to geometry_test.py to use another bilingual checkpoint with an empty geometry course. Reproduction scores can vary across browser rasterizers. The smoke test uses a temporary checkpoint on port 8787.
