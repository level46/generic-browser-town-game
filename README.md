# Generic Browser Town Game

<img src="logo.svg" width="260" alt="Generic Browser Town Game">

A jump and run for practising everyday life: the way to school, shopping, the emergency call, taking the bus. For children who are learning to read, and the grown-ups beside them. In English and German.
Plain JavaScript modules and three.js. No build step, no account, no server: progress stays in the browser.

## Start

```bash
npm start
```

Then open http://localhost:8060/play.html for the game, or http://localhost:8060 for the page about it. This needs Python 3; `npm` only calls `python3 serve.py`. Any other web server will do as well.

## What there is

- **24 tasks in five groups**: family, safety, errands, at home, in the town. Three levels of sums, up to three stars each.
- **An invented town**, Merryton (Kunterstadt in German), with traffic lights, zebra crossings, cars, buses and people. The marked way prefers lights and zebra crossings.
- **Four figures**: Tilda (bear, carries and pushes), Ole (bear, jumps highest), Stups (hedgehog, fastest) and Quirl (duck, second jump and gliding).
- **One or two players** at one screen, with a controller, the keyboard or two touch sticks. Buttons and keys can be changed.
- **Read aloud**: a button reads menus and cards and marks what is being read, with the voices of the device.
- **British English and German**: *DE / EN* in the menu. The game starts in the language of the browser.

Everything in detail: [docs/manual.md](docs/manual.md)

## The town

`tools/make-town.mjs` invents it and writes `data/`. Streets are lines on squared paper; the program bends the paper a little, sets lights, zebra crossings, houses, lamps and trees, and always gives the same town.

```bash
npm run town
```

For a town of your own change `PLAN` (streets), `PLACE` (where the tasks take place) and `STOP` (bus stops) there, then run `npm test`: the tests walk to every place, wait at every light and take a bus from every stop.

## Tests

`npm test` (Node 26) checks town, traffic, buses and what is said at the street, without a screen. The files in `test/` without `.test` run in the page: load one in the browser console, its first lines say how. `autoplay.js` finishes any task by itself.

## Files

| In `src/` | Task |
|---|---|
| `main.js` | the game |
| `quests.js`, `daily.js`, `story.js` | the tasks and what they share |
| `town.js` | ground, walls, ways, traffic lights |
| `traffic.js`, `road.js` | cars, buses and people; rules at the street |
| `body.js`, `input.js`, `controls.js` | walking and jumping, controller, keys, touch |
| `scene.js`, `figures.js`, `rooms.js`, `things.js`, `shapes.js` | everything one sees |
| `manga.js`, `fx.js` | ink, dots, dust and stars |
| `lang.js`, `english.js` | the language: German is written in the code, `english.js` has the English for every text |
| `ui.js`, `reader.js`, `sound.js`, `stars.js`, `money.js` | cards, reading aloud, sounds, progress, sums |

`index.html` is the page about the game, which itself is `play.html`. `sw.js` keeps the game for playing offline; raise its version with every change. The `id` in `manifest.webmanifest` tells browsers which app this is, counted from the root of the address: if you host a copy under another name, put that name there. `tools/make_logo.py` draws the logo and the icons, `tools/make_font.py` the lettering.

## Limits

- In both languages rules, coins and emergency numbers are those of Germany: traffic on the right, euros, 112 and 110. The English cards say that the numbers may be different in other countries.
- It cannot replace practising on a real street with a grown-up.
- Without a voice of the chosen language on the device, reading aloud sounds wrong or stays silent.

## Licence

MIT, see [LICENSE](LICENSE). In `vendor/`: three.js (MIT, [licence](vendor/LICENSE-three.txt)). The town, its shops and all figures are invented.
