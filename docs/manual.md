# Manual

The names below are those of the German game; `src/english.js` has the British English for each of them.

## Tasks (`src/quests.js`, `src/daily.js`)

| Task | What is practised |
| --- | --- |
| Müll rausbringen | four bins; push crates, jump up |
| Kinder zur Schule | packing the satchel, kerb, traffic lights, going with strangers |
| Zum Schwimmen ins Bad | swimming bag, paying, rules at the pool; jumping from mat to mat |
| Zur Pfarrei | greeting, carrying chairs, bells from low to high |
| Einkaufen bei Korbini und Apfelino | shopping list, being polite, coins and change; as customer or at the till |
| **Sicherheit:** Notruf 112, Verlaufen, Es klingelt, Fahrrad-Check | the emergency call and its questions, whom to ask for help, a closed door, helmet and lights |
| **Besorgungen:** Brief, Bibliothek, Bäcker, Apotheke, Pfand, Altglas | address and stamp, alphabet, ordering and paying, medicine, deposit, colours of glass |
| **Zu Hause:** Morgen, Tisch decken, Pfannkuchen, Wäsche, Tiere | clock, left and right, recipe, sorting, what animals may eat |
| **In der Stadt:** Bus, Arzt, Flohmarkt | timetable, telling what hurts, giving change and saving |

Prices, bus times, loan periods and emptying times are made up for the game and say so.

Three stars: finished, no mistake in traffic, at most one wrong answer. The best result of each task counts. Stars collected on the way are only counted. *Sterne* in the menu explains this and sets them back, for one task or all (`src/stars.js`); progress is kept in the browser of each device. *Leicht / Mittel / Schwer* sets the sums: whole euros, halves, tens of cents.
A new task is one async function: `await g.go(…)`, `g.collect(…)`, `g.deliver(…)`, `g.ui.talk / quiz / pack / pay / order / clock / dial / place / plan(…)`; a new line in `DAILY` (or `QUESTS`) shows it in the menu under its group. `src/story.js` has what tasks share: `sort`, `ledge`, `quiz`, `buy`.

## Controller and touch

An Xbox controller walks forward and back with the left stick, and turns left and right with the right one; the left stick pushed sideways looks round. The camera always stands behind the figure (near, far or from above: *Ansicht* in the menu and in the pause); after looking round it swings back by itself. Jumping is on RT and LT (and A), taking on RB (and X); LB scooter, the menu button pauses, also while a card is open (as do Esc and P): the card comes back as it was, or the task is left. The cross walks too. Lists and cards: either stick or the cross, A chooses, B goes back. On a television everything is drawn larger. Sticks, buttons and the keys of both players can be changed in the app (`src/controls.js`: Steuerung in the menu or in the pause, then Tasten ändern); the choice is kept in the browser with the other settings and the controller's counts for both players.

On a tablet or phone each player has two sticks that do what the two on the controller do, changes in the settings included (they stay in place), and three buttons; the yellow label for taking and putting down can be tapped as well; with two players each half of the screen has its own. They appear with the first touch and go when keys or a controller are used. The figure is chosen in the menu and cannot be changed during a task.

## How it works

- `src/town.js` ground, walls, streets, shortest way on foot, traffic lights. `src/body.js` walking, jumping, crates. `src/traffic.js` cars and people. None of these needs a screen; `test/town.test.mjs` tests them on the town.
- The marked way (`route` in `src/town.js`) knows on which side of a main street it walks and changes sides at lights and zebra crossings; somewhere else only if that saves more than about 200 m or there is no crossing. People in the street wait for green, too.
- While playing it looks like a printed manga: thicker ink round whatever is near, dots in the shade and in the sky (`src/manga.js`), clouds of dust, sparkles, a drop of sweat or a big ! over the head (`src/fx.js`), jagged shouts, and cards on paper with the face of whoever speaks (end of `style.css`). A device that asks for less motion gets fewer signs and no shaking.
- `src/traffic.js` cars and people. Each vehicle has its real length and width, follows a rounded line through the bends and claims the stretch it needs for stopping: no other vehicle may enter that. A junction is entered only if it can be left again. People look before they step onto a street and walk round standing cars; players cannot pass through vehicles. People step aside for crates, poles, players and each other, and turn round where there is no room. Whatever a task puts up gets a solid body with `stand` in `src/main.js`.
- `src/reader.js` the yellow speaker button: reads the menu or a card aloud and marks what is being read; it works even when *Texte vorlesen* is off.
- `src/rooms.js` bakery, pharmacy, doctor's practice and parish hall, the school entrance, glass containers, the deposit machine and the market. Shop, pool, flat and library are in `src/main.js`. People of a task can walk to a point (`walk`), stroll round (`orbit`), sit, lie or kneel (`live` in `src/main.js`, `pose` in `src/figures.js`).
- A bus comes to the stop when it is wanted (`bring` in `src/traffic.js`): an ordinary vehicle with a place to halt, so it keeps to all rules of the traffic. `test/bus.test.mjs` tries every stop.
- `src/scene.js` the town to look at, `src/figures.js` figures, people, cars, `src/manga.js` the ink and the dots, `src/main.js` the game, `src/ui.js` cards, `src/money.js` sums.
- `src/lang.js` and `src/english.js` the two languages. The texts stand in German where they are used, and `english.js` has one line for each: `German = English`, with `{0}` for what the game puts in. Whatever gets onto the page is translated on its way; signs, shouts and the voice ask `tr()`. Compare things by their German text, and use `tr()` only for what is shown. The switch in the menu (*DE / EN*) keeps the choice as `gbtg.lang` and loads the page anew, because signs are painted at the start. The town is called Kunterstadt in German and Merryton in English. The books of the library begin with a letter of the same shelf in both languages. `test/lang.test.mjs` finds a text without English and a line nobody uses. For a third language add a file like `english.js` and choose it in `lang.js`.
- `src/sound.js` sounds and the voice. It takes the most natural voice the device has for the chosen language, for English a British one before others of the same quality (`rate`); *Stimme* in the menu goes to the next one. Better voices can be installed in the settings of the device.
- `src/road.js` what is said at the street: always when somebody walks along the carriageway, stands on it, or steps onto it without having looked to both sides in the last six seconds (looking round or turning the figure counts). At a light that is green for people nothing is said, also some steps beside the marking, and whoever set off on green may finish. The screen shows the light one is walking up to (*Warten*, *Gehen*, *Weiter*); `ahead` and `lightFor` in `src/town.js` find it for the screen and for the rule alike. These remarks cost no star; a red light and a main road crossed close to a light or zebra do. In a *Spielstraße* the game says that children may walk there. Where a house leaves no pavement, the very edge is allowed. `test/road.test.mjs` tests it on the streets of the town.
- A round of the traffic lights takes 26 seconds. Cars always stop for people, nobody gets hurt. Crossing a main road away from a light or zebra costs the star only if one is within 60 m.
- `src/things.js` is every object one can take, buy or collect, as a small 3D model by its German name. What is put down stays to be seen: at a place of its own (`on`), or among the others in a container (`fill`). What is on its way lies in the basket at one's side (`hold`, `stow`). `test/things.js` shows all models side by side (`showThings()`), `test/places.js` plays the tasks quickly and shows where everything ends up (`placesTest()`).
- `test/scenes.js` shows the scenes of the tasks as a player sees them (`scenes(['arzt'])`).
- `test/autoplay.js` finishes every task by itself, `test/read.js` checks reading aloud and the stars, `test/touch.js` plays with pretended fingers and changes keys, `test/hopper.js` jumps the courses (`climbs()`) and walks the ways (`walkTo('post')`) with the real keys (both in the browser console, see their first lines; `serve.py` serves them under `/test/`).
