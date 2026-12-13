# Building Meimei

The [OWL bundle](widgets/bauliere/meimei/widget.owl) and [standalone demo](docs/index.html) are checked in. Open the latter in a browser to play locally. Pass `?lang=es` or `?lang=en` to override the browser language.

## Edit the widget

- `src/leopard.js` draws the components of the leopard, the food and the toys on a pixel grid. `src/landscape.cjs` draws the four lighting conditions. `src/trinkets.js` supplies the headpieces and the two parts of the gift. `src/portraits.js` makes the album portraits. The lunar landscape and reef are drawn in `src/moon.js` and `src/ocean.js`. The helmet, uniform and food are in `src/headgear.js` and `src/kitchen.js`. The generated PNG layers live in `src/sprites.json`.
- `src/widget.template` owns the daily shuffle, saved care counters, time, system signals and touch targets. The browser uses selectable sample days and moods in `src/demo.js`. It does not access a phone's clock, battery or media session to simulate care.
- `src/scene.txt` is the shared drawing routine. Keep one statement per line. The generator expands `blit`, `ink`, `label`, loop and rotation blocks into OWL and browser canvas calls.
- `src/strings.json` contains the in-widget text. The store metadata is in `src/build.py` and the widget header.

From the project root, use Python 3.11 or newer to regenerate the OWL file, Spanish store metadata and demo.

```sh
python src/build.py
```

## Extending the collection

Keep each published batch and its seed stable. The persistent `unlocked` value counts a prefix of the deck, so adding an ID to an old shuffle would change what returning players own. To add looks, give them new IDs, keep the current order as the first batch, then append a separate shuffled batch to `deck`. Keep the same state names and widget identity. `known` records the previous size and `lastGift` prevents a second grant on the same day.

Update the portrait roster, album layout, demo sample days and tests alongside the new art. Version 0.3 uses eleven slots and a close cell. Preserve both paths for old and new albums when adding a batch. Check the upgrade with a completed collection and a partly filled one, including a long gap between visits.

## Verify a build

Use JDK 17 and a compatible [OmaLauncher OWL tool](https://github.com/SimonSchubert/omarchy-widgets/tree/main/tools). The widget targets OWL 23. Replace `path/to/owl.jar` below with the downloaded tool.

```sh
java -jar path/to/owl.jar check widgets/bauliere/meimei/widget.owl
java -jar path/to/owl.jar review . widgets/bauliere/meimei/widget.owl
python tests/check.py path/to/owl.jar
```

The Java test host runs the actual OWL code with simulated inputs. It checks drawing commands, gesture handling, persisted state, mood thresholds and the local daily rollover across a daylight saving change. It does not emulate Android's graphics driver or home screen.

For browser tests or changes to the artwork, use Node.js 22.2 or newer with Playwright Core and Chromium. Set `CHROME_PATH` if using a local Chromium executable.

```sh
npm install --no-save --package-lock=false playwright-core
npx playwright-core install chromium
node src/bake.cjs
python src/build.py
node tests/demo.cjs --art
```

Omit `--art` to run the tests without regenerating previews. The browser test verifies that the desktop download and Android link contain the same bytes as the OWL bundle. Before a store submission, also confirm import, text size, long presses and launcher swipe behavior on real hardware.
