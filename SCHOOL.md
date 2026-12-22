# Pip 0.5 · Primary school

Open **Pip_trained.html** to use the trained learner offline. The separate download **Pip_05.html** contains identical code and a snapshot of the trained memory. Browser storage is local to this browser and can be cleared. Choose **Memory → Export JSON** to keep a copy.

For disk autosave on Fedora, run these commands in the directory containing the ZIP.

```sh
unzip PipLab_05.zip
cd PipLab
python3 run.py
```

On Windows extract the archive, then use `py run.py` in PipLab. Python 3.10+ and a recent browser are sufficient. No model service or GPU is required. The launcher opens [the local sandbox](http://127.0.0.1:8765) and uses **state.json**. Use one tab per state file. Wait for **Saved to disk** before closing the launcher with Ctrl+C. Running the same command resumes from the saved state.

## Try a transfer experiment

In **School**, choose **Teach a fact**. Enter `A puffin is a bird.` Now ask `Why does a puffin have feathers?` The expected chain is puffin → bird → feathers. The original checkpoint has no puffin entry. The dialog can also remove your additional facts.

Click a stage on the right and choose **Explore** to inspect the training examples and questions for a lesson. Change one or two parts of a question to test transfer.

| Try in School | Expected answer |
| --- | --- |
| 5 boxes of 7 pens. I give away 6. How many are left? | 29 |
| 5/8 of 40 | 25 |
| I pay 100 for 6 pens at 12 each. What change? | 28 |
| Minutes from 23:50 to 00:15 | 25 |
| Mia is in the park. Then she goes to school. Where is Mia now? | school |
| Amy is taller than Max. Max is taller than Leo. Is Amy taller than Leo? | yes |
| Why does an oak need water? | oak → tree → green plant → plant → living thing → water |
| Draw 3 groups of 4 squares | 12, illustrated in the notebook |

**Count a picture** accepts taps and local images. Use separate dark items on white or transparent backgrounds. Neighboring connected marks count as one. The class notebook illustrates arithmetic with counters and tiles. The Language whiteboard has its own pen controller. Use **Language** for single-object drawing and previous command skills, **Concepts** for visual definitions, and **Playground** for the bilingual action learner.

## Replay training or resume from a checkpoint

Use **Memory → Import** to load a JSON file from **training**. This replaces the entire active state, so export your current learner first. In the School tab select **One lesson** or **Start learning**. Use **Stop & save** to pause. Automatic teaching pauses after each 14-lesson stage. Press **Continue** for the next stage. Every lesson is applied to a temporary copy and retained only after all current and past checks pass. The program stops on a failed review. It does not automatically repair the lesson.

| Snapshot in training | Cumulative lessons | Cumulative review | New-question suite | Bytes |
| --- | ---: | ---: | ---: | ---: |
| before-school.json | 0 | — | 0/56 | 24,422 |
| foundations.json | 14 | 28/28 | 14/14 | 27,617 |
| grade-1.json | 28 | 56/56 | 28/28 | 32,503 |
| grade-2.json | 42 | 84/84 | 42/42 | 35,353 |
| grade-3.json | 56 | 112/112 | 56/56 | 37,381 |

The before-school snapshot preserves Pip 0.4 language, geometry and action skills. Its baseline above measures only the new school interface. **state.json** starts as a copy of **training/grade-3.json**. A fresh **Pip.html** has no prior training. Earlier Pip JSON versions are accepted. Opening a checkpoint directly with the launcher's `--state` flag updates it in place. Make a copy to protect reference files.

## Curriculum design

This is a selected sequence in English. It is an experiment in cumulative learning rather than a complete school curriculum or a standardized assessment. The stage labels are approximate. We consulted the English primary programmes for [mathematics](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study), [English](https://www.gov.uk/government/publications/national-curriculum-in-england-english-programmes-of-study/national-curriculum-in-england-english-programmes-of-study) and [science](https://www.gov.uk/government/publications/national-curriculum-in-england-science-programmes-of-study/national-curriculum-in-england-science-programmes-of-study) for topic selection. The lesson order and evaluation are specific to Pip.

- **Foundations** introduces zero, counting, comparing, letters, spelling, colors, categories, opposites, senses, position, time and patterns.
- **Grade 1** adds place value, addition, subtraction, short stories, shapes, living things, parts of speech, family and jobs.
- **Grade 2** adds hundreds, equal groups, halves, quarters, units, the calendar, spelling changes, reading, habitats, materials and transitive relationships.
- **Grade 3** adds multiplication, division, fractions, multi-step stories, perimeter, area, elapsed time, money, plant functions, water changes, causes, geography and explanation.

## What changes during training

**lessons.js** contains the teacher's examples and review questions. **school.js** adds facts and sequences and selects the unique candidate operation matching each set of labeled examples. The final state stores 409 relationship entries, 32 operation or spelling mappings, 12 ordered lists and one visual feature selection. The 32 mappings can reuse the same underlying mathematical function. Many of the 409 entries are word labels. The count is not a count of independent concepts.

**counting.js** measures foreground area, occupied rows, maximum row coverage and the number of separate regions. The learner chooses the feature matching four images labeled 0, 1, 2 and 4. Region extraction is programmed. Tiny components under 24 working pixels are ignored. **classroom.js** provides the user interface, automatic lessons and notebook diagrams.

The student answers from its checkpoint using a programmed grammar, arithmetic candidates, sequence operations and graph traversal. It does not read review answer keys to answer questions. The course and its checks remain available in the code for training and review. Checkpoint loading validates the school state against this exact curriculum version. Use **Teach a fact** for custom additions. If changing built-in lesson data, reproduce the course from the original **training/language.json** before rebuilding the trained HTML.

The design is intentionally narrow. It cannot read arbitrary prose, handle all exceptions in English, understand every real-world situation or guarantee correct answers to unfamiliar phrasing. A missing fact means unknown. Color, job and habitat associations are typical examples. Causal links express possibilities. In natural images shadows, texture, overlap and lighting can defeat the simple counter. No school training uses an LLM.

## Reproduction

**training/school-results.json** includes per-stage scores and the 56 separate transfer items. They use the same supported language formats as instruction. The additional 125 seeded arithmetic cases and 39 synthetic picture tests are controlled regression checks. None measures equivalence to a human child. The source also contains the earlier playground, language and geometry checks.

For optional development tests use a separate output directory. Set CHROMIUM to a suitable browser executable or install Chromium through Playwright.

```sh
python3 build.py
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install playwright
python3 -m playwright install chromium
python3 school_test.py reproduced-school
python3 language_test.py reproduced-language
python3 geometry_test.py reproduced-geometry
python3 train_test.py reproduced-playground
python3 smoke_test.py
```

The school script imports the trained v0.4 memory, runs all 56 lessons, saves each stage, reloads it, scores the separate items and checks that the Playground brain was preserved. It also checks adding a fact, output skills and stopping and resuming. A snapshot stores learned data and progress. Use it with the matching program. The JSON alone is not an executable model.

The original [Language](LANGUAGE.md), [Concepts](CONCEPTS.md) and [Playground](PLAYGROUND.md) guides describe the earlier exercises. This guide supersedes their setup and current checkpoint names.
