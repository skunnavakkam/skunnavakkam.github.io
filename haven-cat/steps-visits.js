// Conversations that only happen if the player goes back to someone.
// No journal entries or payments. Keep the usual work available first.
import { index } from './steps-state.js';
export function visits(r) {
  const { s } = r;
  if (s.load || s.chapter === index.done) return;
  function once(bit, id, label, lines) {
    if (s.visits & (1 << bit)) return;
    r.actor(
      id,
      label,
      () => {
        r.set({ visits: s.visits | (1 << bit) });
        r.say(lines);
      },
      { r: 0.935 },
    );
  }
  const since = (k) => s.chapter >= index[k];
  if (since('awning') && !since('wash'))
    once(0, 'tansy', 'Wait under the roof with Tansy', [
      ['Tansy', 'You think the rain’s stopped, then you turn your head and the whole tree falls out of your ear.'],
      ['You', 'She lets me have the dry end of the bench.'],
    ]);
  if (since('wash') && !since('trail')) {
    once(
      1,
      'oat',
      s.lookout ? 'Look down with Oat' : 'Inspect Oat’s uniform',
      s.lookout
        ? [
            ['Oat', 'I saw a whole house go by. Blue door. Two windows.'],
            ['You', 'A house?'],
            ['Oat', 'For a bird. Someone had taken the bird out. I looked.'],
          ]
        : [
            ['Oat', 'I can have a pocket when I can show him something worth putting in it.'],
            ['You', 'She opens her mouth. There’s an excellent little screw inside.'],
          ],
    );
    if (since('ivy'))
      once(2, 'dovetail', 'Watch Dovetail work', [
        ['You', 'There’s a splint running the length of his front leg. It ends in a point of brass.'],
        [
          'Dovetail',
          'If I’d known how much easier it was to draw straight lines like this, I’d have got it caught years earlier.',
        ],
      ]);
  }
  if (since('view') && !since('trail'))
    once(3, 'tiller', 'Wait with the family', [
      ['Tiller', 'Do you ever start a journey with the wrong number of feet?'],
      ['You', 'Usually I get to choose.'],
      ['Tiller', 'Lucky.'],
    ]);
  if (since('span') && !since('cut'))
    once(4, 'knox', 'Check the band on Knox’s leg', [
      ['Knox', 'It says where I’m from. A person in a red hat put it there when I was very small.'],
      ['You', 'Where are you from?'],
      ['Knox', 'I can’t bend that far.'],
    ]);
  if (since('ridge') && !since('daylight')) {
    once(5, 'joey', 'Look under the little one’s paw', [
      ['You', 'An emerald shell, six legs and two long antennae.'],
      ['You', 'The beetle stands up and walks off.'],
    ]);
    once(6, s.exchange ? 'tansy' : 'knox', 'Ask about the falling timber', [
      [s.exchange ? 'Tansy' : 'Knox', 'There was a little puff of water and the last board just stood up on end.'],
      ['You', 'Do you want to see it?'],
      [s.exchange ? 'Tansy' : 'Knox', 'I think I’ll stay on this rug for a while.'],
    ]);
  }
  if (since('post'))
    once(7, 'guest', 'Wait for Doe to fall asleep', [
      ['Dime', 'She looks even smaller when she’s asleep.'],
      ['You', 'There’s a strip of yellow in her fist.'],
      ['Dime', 'She thinks she’s holding the sun down.'],
    ]);
}
