// The card about the stars: what they are for, how many there are, and starting again from zero.
import { QUESTS } from './quests.js';
// save: the progress, now: the chosen task, store: keeps the progress
export async function stars(ui, save, now, store) {
  for (;;) {
    const got = QUESTS.reduce((a, q) => a + (save.stars[q.id] ?? 0), 0), any = got > 0 || save.coins > 0;
    const reset = await ui.show(`<p class="who">Deine Sterne</p><p class="sum"><span>Aufgaben <b>${got} von ${QUESTS.length * 3}</b></span><span>Unterwegs gesammelt <b>${save.coins}</b></span></p><p class="says">Für jede Aufgabe gibt es bis zu 3 Sterne:</p><ul><li class="yes">Du hast die Aufgabe geschafft.</li><li class="yes">Du hast im Verkehr alles richtig gemacht.</li><li class="yes">Du hast höchstens einen Fehler gemacht, zum Beispiel beim Rechnen.</li></ul><p>Dein bestes Ergebnis zählt. Wenn du noch einmal spielst, verlierst du keine Sterne. Die Sterne auf der Straße zeigen dir den Weg und werden extra gezählt.</p><div class="answers"><button class="main" id="ok" data-back>Alles klar</button>${any ? '<button id="reset">Sterne zurücksetzen</button>' : ''}</div>`,
      (el, end) => { el.querySelector('#ok').onclick = () => end(false); if (any) el.querySelector('#reset').onclick = () => end(true); });
    if (!reset) return;
    const mine = save.stars[now.id] > 0, l = [['Nichts, behalten'], ...(mine ? [[`Nur „${now.name}“`, () => { delete save.stars[now.id]; }]] : []), ['Alle Sterne', () => { save.stars = {}; save.coins = 0; }]];
    const what = l[await ui.talk('Zurücksetzen', 'Welche Sterne sollen weg?', l.map((q) => q[0]))]; if (!what[1]) continue;
    if (await ui.talk('Sicher?', mine && what === l[1] ? `Die Sterne für „${now.name}“ sind dann weg. Das kann man nicht rückgängig machen.` : 'Alle Sterne sind dann weg, auch die gesammelten. Das kann man nicht rückgängig machen.', ['Nein, behalten', 'Ja, löschen']) === 1) { what[1](); store(); }
  }
}
