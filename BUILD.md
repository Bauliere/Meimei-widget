# Building Meimei 0.4.0

The [OWL bundle](widgets/bauliere/meimei/widget.owl) and [standalone demo](docs/index.html) are checked in. Open the latter in a browser to play locally. Pass `?lang=es` or `?lang=en` to override the browser language.

## Edit the widget

- `src/leopard.js` draws Meimei and the toys. `src/trinkets.js` supplies headpieces and the gift. `src/headgear.js` supplies the lunar helmet and captain’s uniform. `src/costumes.js` draws the ghost hood, detective outfit, magnifying glass, pajamas and bear. `src/kitchen.js` draws the twenty dishes.
- `src/landscape.cjs`, `src/moon.js` and `src/ocean.js` draw five landscapes in four lighting conditions. `src/portraits.js` makes album portraits. `src/bake.cjs` creates translucent night layers for the ghost, keeping the eyes and mouth opaque, and writes the indexed PNGs to `src/sprites.json`.
- `src/widget.template` handles the daily shuffle, care, memories, time, system signals and touch targets. `src/demo.js` models the same interactions in the browser using simulated days, times and moods.
- `src/scene.txt` is the shared drawing routine. Keep one statement per line. The generator expands `blit`, `ink`, `label`, loop and rotation blocks into OWL and browser canvas calls.
- `src/strings.json` contains the in-widget text. The store metadata is in `src/build.py` and the widget header.

From the project root, use Python 3.11 or newer to regenerate the OWL file, Spanish store metadata and demo.

```sh
python src/build.py
```

## How memory works

Each widget instance stores four short lists locally. Keep the browser and OWL rules in sync.

| State | Update rule |
| --- | --- |
| `tastes` | Keep the eight most recent dish IDs, newest first. A favorite needs at least two servings. Break frequency ties by recency. Compare with the favorite **before** inserting a new meal to award one extra bond point. |
| `care` | Keep the eight most recent care actions. Petting, play (including high fives) and feeding each have a distinct ID. The most frequent category sets the trait once it reaches three. |
| `visits`, `latest` | Store one count and one last day per meal period. Count a care action at most once per period per local day. Three distinct days establish a routine. A gap of more than seven days resets that period. Passive launcher views never count. |

In OWL, the four periods start at 05:00, 11:00, 16:00 and 19:00 local time. Dinner runs until the next 05:00 rollover. In the demo, pick a scene to simulate a period and use **Next day** to advance the clock. Reloading starts a fresh session.

To test a reset, open **Day**, choose **Forget** and confirm with **Erase**. Verify that all four lists reset while the album, bond and lifetime care totals stay intact.

## Extending the collection

Keep each published batch and its seed stable. The persistent `unlocked` value counts a prefix of the deck, so adding an ID to an old shuffle would change what returning players own. To add looks, give them new IDs, keep the current order as the first batch, then append a separate shuffled batch to `deck`. Keep the same state names and widget identity. `known` records the previous size and `lastGift` prevents a second grant on the same day.

Version 0.4.0 uses a five-column, three-row album with fourteen portraits and one close cell. A fresh album shuffles all fourteen IDs. If the launcher retains the instance state, an in-place upgrade preserves the order of the nine portraits from 0.2 or the eleven from 0.3, then appends the remaining batches. A new widget instance starts with its own state.

Update the portraits, album layout, demo sample days and tests alongside the art. Check both upgrade paths with complete and partial collections, including a long gap between visits.

## Verify a build

Use JDK 17 and a compatible [OmaLauncher OWL tool](https://github.com/SimonSchubert/omarchy-widgets/tree/main/tools). The widget targets OWL 23. Replace `path/to/owl.jar` below with the downloaded tool.

```sh
java -jar path/to/owl.jar check widgets/bauliere/meimei/widget.owl
java -jar path/to/owl.jar review . widgets/bauliere/meimei/widget.owl
python tests/check.py path/to/owl.jar
```

The Java test host runs the actual OWL code with simulated inputs. The rotation test covers 140 days, including the 5 a.m. rollover across a daylight saving change. The suite also checks drawing commands, gesture handling, persisted state and mood thresholds. It does not emulate Android’s graphics driver or home screen.

For browser tests or changes to the artwork, use Node.js 22.2 or newer with Playwright Core and Chromium. Set `CHROME_PATH` if using a local Chromium executable.

```sh
npm install --no-save --package-lock=false playwright-core
npx playwright-core install chromium
node src/bake.cjs
python src/build.py
node tests/demo.cjs --art
```

Omit `--art` to run the tests without regenerating previews. The browser test verifies that the desktop download and Android link contain the same bytes as the OWL bundle. Before a store submission, also confirm import, text size, long presses and launcher swipe behavior on real hardware.
