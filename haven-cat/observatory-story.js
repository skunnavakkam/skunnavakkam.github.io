import { chapters, end, animals } from './observatory-book.js';
import { anchors, span } from './observatory-plan.js';
import { soundStage } from './observatory-score.js';
import { guests } from './observatory-guests.js';
import { opening } from './observatory-ticket.js';
import { witnesses } from './observatory-witness.js';
import { pupil } from './observatory-pupil.js';
import { closing } from './observatory-closing.js';
import { openHouse } from './observatory-after.js';
export { notes } from './observatory-notes.js';
const speak = {
  Oona: [
    'You can call me Oona. Please don’t call me the emergency supply of small screws.',
    'I had a very good seat once. A man put his hat on it, and there was just room under the brim.',
    'Brindle says I lean too far to port. I had to put the spare screws somewhere.',
    'I’ve stopped asking what Brindle would do. Only for very short stretches.',
    'My paws are shaking. I counted all the screws. They’re shaking too.',
  ],
  Kestrel: [
    'There’s a clear night behind those walls. I spent thirty years bringing children indoors to see it.',
    'The parents liked it when I told them owls were wise. The children wanted to know how often we missed.',
    'Whenever a pupil said something especially silly, I wrote down exactly what I’d asked.',
    'The class had a terrible whistle. From this distance I rather miss it.',
    'I have brought a very small handkerchief. Don’t let Brindle see.',
  ],
  Brindle: [
    'Never set a hat on the projector. I lost a lovely boater that way.',
    'The big knob says HISTORY. It sets the fan speed. The label was left over.',
    'A visitor once asked me to stop the Earth. I gave her the brake and a chair.',
    'I was Oona’s age when someone first let me in here alone. I walked round touching things for an hour.',
    'I’m trying to memorise how the door closes. Very ordinary sound. I’ve known it all my life.',
  ],
};
const payment = [1, 1, 2, 2, 1, 1, 1, 2, 2, 2, 1, 1, 3, 2, 1, 1, 2, 2, 2, 1, 2, 2, 3, 2, 2, 1, 2, 1, 3, 2];
const edges = { drum: 0.369, whisper: 0.329, ear: 0.329, clock: 0.342, pendulum: 0.32, sound: 0.283 };
const val = (v) => (typeof v === 'function' ? v() : v);
export function story(a, back) {
  const { ctx } = a;
  const score = (a.score = soundStage(a));
  const actor = (name) => a.people[name];
  function look(name) {
    const resident = actor(name);
    if (resident && span(a.pos, resident.point) < 1.741) resident.portrait();
  }
  function say(lines, done, who) {
    if (!lines?.length) {
      done?.();
      return;
    }
    if (who !== false) look(who || lines[0][0]);
    ctx.say(lines, done);
  }
  function ask(name, text, options, next) {
    look(name);
    ctx.ask(name, text, options, next);
  }
  function step(lines, after, who) {
    const s = ctx.state;
    if (s.step >= end) return;
    const last = s.step++;
    a.remember(true);
    if (payment[last]) ctx.earn(payment[last]);
    else ctx.save();
    // Keep a conversation on the spot until the old operator has
    // finished speaking. Positions may change with the new chapter.
    say(lines, after, who ?? false);
  }
  const stage = () => chapters[ctx.state.step].id;
  function is(active) {
    if (typeof active === 'string') return active === stage();
    if (Array.isArray(active)) return active.includes(stage());
    return active(ctx.state, stage());
  }
  function site(active, key, label, doIt, extra = {}) {
    const npc = actor(key);
    const pos = npc ? () => npc.point : anchors[key];
    if (!pos) throw new Error('Missing Sea Gate position ' + key);
    const available = () => is(active) && (!extra.when || extra.when());
    const action = () => (available() ? val(label) : '');
    const use = () => {
      if (!action()) return;
      if (npc) look(key);
      score.ready();
      doIt(ctx.state);
    };
    return a.point(pos, action, use, {
      key,
      priority: 0.183,
      lip: edges[key],
      range: key === 'pilot' ? 1.286 : 1.013,
      ...extra,
    });
  }
  function talk(active, key, use) {
    return site(active, key, 'Talk to ' + key, use, { priority: 0.336, range: 1.13 });
  }
  const r = {
    a,
    ctx,
    score,
    step,
    site,
    talk,
    say,
    ask,
    stage,
    look,
    save: () => ctx.save(),
    get s() {
      return ctx.state;
    },
  };
  a.point(
    anchors.van,
    'Ride down to Lighthaven',
    () => {
      ask(
        'The hill van',
        ctx.state.step === end ? 'Going back to registration?' : 'Heading down? Your place is safe here.',
        [
          ['yes', 'Ride down'],
          ['no', 'Stay on the hill'],
        ],
        (v) => {
          if (v === 'yes') back();
        },
      );
    },
    { lip: 0.461, range: 1.145, key: 'van' },
  );
  opening(r);
  guests(r);
  witnesses(r);
  pupil(r);
  closing(r);
  openHouse(r);
  for (const name of animals) {
    const person = actor(name);
    a.point(
      () => person.point,
      () => (ctx.state.step < end ? 'Talk to ' + name : ''),
      () => {
        const n = ctx.state.step;
        const i = n < 6 ? 0 : n < 14 ? 1 : n < 19 ? 2 : n < 25 ? 3 : 4;
        say([[name, speak[name][i]]]);
      },
      { key: name, priority: -0.218, range: 0.883 },
    );
  }
  // The hill keeps some personal effects that have no bearing on the
  // inheritance. Reading them changes the later line at the same site.
  const details = [
    [
      'programme',
      'Open last year’s programme',
      'Every page says PLEASE REMAIN SEATED. Small teeth have cut out a door in every O.',
      'It folds into a tiny chair that’s just my size.',
    ],
    [
      'ticket',
      'Sniff the ticket bowl',
      'Inside the bowl are two acorn caps, a washer and a star cut from the foil on a chocolate.',
      'Three grown-up tickets and one child.',
    ],
    [
      'wind',
      'Read the sundial',
      'The bronze is warm under my nose. The night shift has put a CLOSED sticker on the shadow.',
      'There’s a note from the morning shift. It says “Very funny.”',
    ],
    [
      'truss',
      'Follow the bridge from here',
      'The real bridge is lower than the one in the theatre. There’s a light crawling along it.',
      'Another light. Nobody’s asking it to come back.',
    ],
    [
      'clock',
      'Watch the second hand',
      'It hesitates at twelve. When I put out a paw it hesitates at six as well.',
      'I take my paw away. It pretends none of this happened.',
    ],
    [
      'voyage',
      'Look at the old star chart',
      'The name of a little star has been erased. I can still make out most of it. “Jam.”',
      'It was written beside the star with an actual pawful of jam.',
    ],
    [
      'bench',
      'Check the folding seat',
      'There is a perfectly good pencil under the cushion. I roll it onto the floor.',
      'An improvement.',
    ],
    [
      'pendulum',
      'Watch the north clock',
      'The owl has made a tiny pencil mark for every time somebody asked whether it was lunchtime.',
      'The hand is coming round to one of the marks. I’m listening to my stomach.',
    ],
    [
      'lamp',
      'Smell the spare lamps',
      'The one in the middle smells of hot dust. A familiar smell. Someone has kept it on for me.',
      'My whiskers curl up in the warm air.',
    ],
  ];
  details.forEach(([k, label, first, another], i) => {
    site(
      (s) => s.step > 0,
      k,
      label,
      (s) => {
        const known = s.curios & (1 << i);
        s.curios |= 1 << i;
        ctx.save();
        say([['You', known ? another : first]]);
      },
      { priority: -0.512 },
    );
  });
  return r;
}
