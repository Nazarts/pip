# Pip 0.6 · Number discovery

Open **Pip_trained.html** in a recent browser. **Pip_06.html** is the same trained app for standalone download. The experiment runs offline. The trained checkpoint opens on eight sets of three. No GPU, language model, external service or installation is needed.

For automatic disk checkpoints on Fedora, open a terminal in the folder containing the ZIP.

```sh
unzip PipLab_06.zip
cd PipLab
python3 run.py
```

On Windows extract the ZIP and run `py run.py` in PipLab. The Python 3.10+ launcher opens [the local app](http://127.0.0.1:8765). Use one launcher and tab per file. Wait for **Saved to disk** before stopping the server with Ctrl+C. The standalone version saves in browser storage. Export JSON via **Memory** before moving the file or clearing browser storage.

## The experiment

- Click **Try unequal sets**. With 3, 3, 4, 3 the shortcut fails its applicability check and the learner obtains 13 by sequential joining.
- Choose **Compare**. Ask about pictures of four and three objects. Change the numbers or change the pictures to vary colors, sizes and shapes. **Teach this pair** accepts a comparison label for picture B relative to A. A conflicting label is rejected if it eliminates all remaining hypotheses.
- Use **Replay training** to watch the complete sequence or **Reset discovery** and **One lesson** to inspect it step by step. Both reset only the new experiment. **Stop & save** pauses automatic teaching. Use **Run lessons** to resume. The last two steps are **Explore patterns** and **Can it be faster?**
- Open **Lab notes** for the chosen picture tests, evidence counts and returned program. In **Language** ask `What is 13 times 7?` or `8 groups of 3`. These forms call the new worker, which declines until it has found a rule. The ordinary language parser supplies the two argument values. Names such as “multiplication” appear in the interface and test code.
- The other four labs retain v0.5 capabilities. **School** still contains its original arithmetic lessons and can solve arithmetic through its older route. Use **Discovery** to evaluate the new model. The earlier guides are [School](SCHOOL.md), [Language](LANGUAGE.md), [Concepts](CONCEPTS.md) and [Playground](PLAYGROUND.md).

## What the student was given

The student runs inside a Web Worker composed of **vision6.js**, **learner6.js** and **worker6.js**. The parent page owns the deterministic visual teacher, UI, language bridge and test controls in **lab6.js**. Only the worker's own model is sent with a request. A visual demonstration contains RGBA arrays and, for comparison, one relative label. The student receives no teacher object coordinates or answers for equal groups. The browser worker can be inspected independently. The Node test also executes the inference core without loading the app, old checkpoint, teacher or vision code.

The method is bounded program synthesis. The developer supplies perception, pair matching, one-token actions, candidate features, a loop grammar, a search objective and a general optimizer. The learner selects which measurement explains comparison, infers two action programs and searches its own traces for a reusable rule. No product table, arithmetic product operator or worked equal-group total is supplied to that search. Counting regions is an available sensor. Integers, iteration and token manipulation are built in. This is a constrained computational experiment and does not demonstrate general human-like mathematical understanding.

## How the result arose

1. **Match.** The sensors report connected regions, colored area, occupied rows and the widest row. The matching procedure pairs units until one side runs out. Four sensors and six mappings from outcomes to words give 24 hypotheses. After the first 4 versus 3 example, 8 survive. A minimax query selector asks for labels on the most informative pairs in a pool. Five small dots versus one large dot leaves 2 hypotheses. Two pictures of three dots with different sizes leave 1. The student never needs to hear “more” in this run because each assignment is a permutation of three known words.
2. **Act.** Short programs choose a starting bag and an input to scan. On each visit they may put down or lift individual tokens. Three visual demonstrations per action filter the candidates. Joining keeps two equivalent directions. A fixed tie-break chooses the first input as the initial bag. Removing more than is available is undefined in this world.
3. **Explore.** On small probes the student tests closure, an empty identity and associativity. Only joining passes. It generates all 1,092 nonempty sequences of lengths one through six over the three smallest observed positive sizes. It executes the learned token program to obtain totals. No group totals come from the teacher.
4. **Find a program.** The learner partitions traces by properties such as first size, last size, length, number of distinct sizes, minimum, maximum and changes between neighbors. It also tries all traces together. It looks for two features that predict the total, rejecting conflicting projections and requiring at least 12 distinct examples and 3 distinct values per argument. It tries 96 possible recurrences per surviving projection. Of 732 projections, 16 reach this step and 1,536 program evaluations are attempted. Search favors distinct supporting cases and then total support. Ties use enumeration order. The selected subset has one distinct set size and 18 supporting examples. The selected inputs are first size and length. Its base is zero. Each step applies learned action 0 to the previous state and the first size.
5. **Optimize.** Only after this search, a compiler replaces token loops with counter increments or decrements in bulk. It tests these substitutions, then tries binary splits of a chain of identical inputs, reusing equal subtotals. It keeps one low-cost plan per span and caches plans. It does not guarantee a globally shortest addition chain. The compiler is programmed. The plan depends on the discovered operation. For eight threes it produces 6, 12, 24 in three joins. The reference count is seven joins after the first set, omitting the initial join with zero. Neither count includes planning, picture processing or setup. No wall-clock speedup is claimed.

## Verification and files

**state.json** starts as a copy of **training/discovery.json**. The full compact JSON is 39,880 bytes in this run. The numerical learner occupies 870 compact bytes excluding the host log and code. These are serialization sizes. **training/learner.json** is the readable worker-only data. Use the full checkpoint for UI imports.

In **Memory → Import**, load any of the following snapshots from **training** to resume. Import replaces the active checkpoint, so export first if you want to keep your own changes.

| File | Last completed step |
| --- | --- |
| before-discovery.json | v0.5 retained and Discovery empty |
| comparison.json | Visual comparison |
| joining.json | Addition by moving tokens |
| removal.json | Subtraction by removing tokens |
| recurrence.json | Inferred rule before optimization |
| discovery.json | Optimized and checked |

**training/discovery-results.json** records the fitted program, training log and scores. Independent scoring checked 289 mixed-shape image pairs, including 136 removal underflows, 156 equal-group picture tasks, 1,369 input pairs before compilation and all 16,641 pairs from 0 through 128 after compilation. All 990 unequal triples over 0 through 9 avoided the shortcut. These are controlled tests with known formats. The result was identical with the prior school memory empty. Swapping the action order changed the selected action ID correctly. Supplying only removal caused the search to decline. Label noise, touching objects, radically different sensors or a different hypothesis space may change the result.

Two-picture inputs support 0–24 items per picture. For up to 12 sets with at most 24 items each, the group demonstration uses actual pixels. The larger numerical mode and the zero-set boundary use the learned program directly. The two numerical arguments are limited to integers 0–128. Unequal lists accept 1–12 sets.

To check the trained core with Node 18+ alone, use `node verify6.cjs`. For full browser reproduction use a new output directory. The developer tests use Playwright. Set CHROMIUM to a local browser executable to skip downloading Chromium.

```sh
python3 build.py
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install playwright
python3 -m playwright install chromium
python3 discovery_test.py reproduced-discovery
node verify6.cjs reproduced-discovery/learner.json
```

To retrain the bundled edition after editing the algorithm, back up your active state, rebuild, run the discovery test with **training** as its output, then rebuild again. The build embeds **training/discovery.json** in the portable edition. Use **Memory → Import** to update an existing browser profile.
