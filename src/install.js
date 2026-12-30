// The Install buttons (or a block with one in it): shown only while the browser offers to install the app and it is not installed yet.
// Browsers without that offer (Safari, Firefox) never send the event, so the buttons stay hidden there.
const buttons = document.querySelectorAll('[data-install]');
let offer = null;

const show = (on) => buttons.forEach((b) => { b.hidden = !on; });

addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault(); // no banner of the browser's own over the game
  offer = e;
  show(true);
});
addEventListener('appinstalled', () => { offer = null; show(false); });

buttons.forEach((b) => (b.querySelector('button') || b).addEventListener('click', async () => {
  if (!offer) return;
  const o = offer;
  offer = null; // an offer can be used once; the browser sends a new one if it was declined
  show(false);
  await o.prompt();
}));
