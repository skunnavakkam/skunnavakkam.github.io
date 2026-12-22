import { X, fence } from './steps-chart.js';
import { chapters, act, index, clueCount, stranded } from './steps-state.js';
const route = (title, x, z, search = 4.45) => ({ title, at: [X + x, z], search });
const stop = (title) => route(title, -11.92, 45.39, 4.12);
const garage = (title) => route(title, 10.514, 40.694, 5.19);
const wash = (title) => route(title, -20.546, 33.59);
const ivy = (title) => route(title, 10.317, 35.24);
const view = (title) => route(title, 18.391, 25.989);
const red = (title) => route(title, -2.98, 23.176);
const star = (title) => route(title, 18.762, 1.913);
const glen = (title) => route(title, -3.98, 33.493, 5.68);
const shelter = (west, title) => (west ? route(title, -18.15, 13.075, 4.64) : route(title, 11.421, 13.538, 4.125));
export function objective(s) {
  const west = s.exchange,
    name = stranded(s) === 'knox' ? 'Knox' : 'Tansy';
  const here = act(s);
  const drop = (title) => (s.drop ? route(title, s.drop[0], s.drop[1], 3.91) : null);
  switch (here) {
    case 'desk':
      return stop('Meet the path crew at the tram stop');
    case 'awning':
      return garage('Find the kitten who called from the garage');
    case 'sling':
      return s.load
        ? stop('Bring Oat back to Anvil')
        : (drop('Get Oat back into her sling') ?? garage('Take Oat off the wet canvas'));
    case 'first':
      return stop('Find a post for a very small volunteer');
    case 'wash':
      return wash('Reach the carpenter in the Wash House');
    case 'bolt':
      return wash('Free the bolts on the laundry door');
    case 'cloth':
      return wash('Make a promise to Dovetail');
    case 'ivy':
      return ivy('Meet Tiller at Ivy Cottage');
    case 'porch':
      return ivy('Get the little one out from under the boards');
    case 'view':
      return view('Find out why Knox won’t leave Grand View');
    case 'shade':
      return view('Give Knox a way past the window');
    case 'span':
      return red('Find out what the Red Bridge can bear');
    case 'banks':
      return red('Divide the work with Anvil');
    case 'trail':
      return s.wait
        ? red('Get the family across the Red Bridge')
        : !s.trail
          ? ivy('Set out with Tiller and the children')
          : shelter(west, 'Lead the family to ' + (west ? 'Sky Hall' : 'the Glasshouse'));
    case 'cut':
      return shelter(west, 'Find out who made it through');
    case 'sweep':
      return s.load
        ? shelter(false, 'Get ' + name + ' out of the rain')
        : (drop('Collect ' + name + ' and the sling') ??
            route('Look for ' + name + ' below the Red Bridge', 2.717, 21.33, 4.77));
    case 'ridge':
      return route('Open a crossing above the wreck', 0, 10.03, 9.711);
    case 'count':
      return shelter(true, 'Count the arrivals with Anvil in Sky Hall');
    case 'twine':
      return s.snug || clueCount(s) >= 2
        ? shelter(true, 'Compare notes with Oat at Sky Hall')
        : route('Who else has been working on these paths?', -2.78, 28.916, 19.3);
    case 'loft':
      return star('Check the drying rack at the Starling');
    case 'below':
      return glen('Find the people who sew in the dark');
    case 'compact':
      return glen('Hear the conditions of a rescue');
    case 'warrant':
      return shelter(true, s.marked ? 'Make a tally for three' : 'Ask Anvil to accept three more');
    case 'open':
      return glen(
        'Open the ' + (s.witness ? 'creek shutter' : 'street door') + ' with ' + (s.witness ? 'Tansy' : 'Hush'),
      );
    case 'pass':
      return s.load
        ? s.witness
          ? wash('Get Doe to the Wash House')
          : stop('Tuck Doe under the tram bench')
        : (drop('Pick up the little passenger') ?? glen('Take the smallest through the exit'));
    case 'post':
      return glen('Bring the last volunteer out');
    case 'daylight':
      return shelter(s.witness, 'Check in at ' + (s.witness ? 'Sky Hall' : 'the Glasshouse'));
  }
}
export function info(ctx, away) {
  const s = ctx.state,
    k = s.chapter,
    complete = s.complete;
  const start = {
    title: k ? 'Return to the hill by the Telegraph fence' : 'Meet the volunteer by the Telegraph fence',
    at: fence,
    search: 4.54,
  };
  const task = complete ? null : away ? objective(s) : start;
  const notes = [];
  const after = (id) => k > index[id];
  if (after('desk')) notes.push('Anvil has ten names. She counts departures and arrivals separately.');
  if (after('first')) notes.push('Oat took the ' + (s.lookout ? 'lookout’s patch.' : 'carpenter’s patch.'));
  if (after('cloth'))
    notes.push(
      s.canvas ? 'The clean oilcloth went to Grand View.' : 'Dovetail saved enough canvas for the folding bridge.',
    );
  if (after('banks'))
    notes.push(
      s.exchange
        ? 'Tiller’s family were promised Sky Hall. Dovetail took the Glasshouse.'
        : 'Each party kept to its own bank.',
    );
  if (after('cut')) notes.push('The Red Bridge gave way on the second crest.');
  if (s.snug) notes.push('Three sizes of strap tucked away under the stream steps.');
  if (after('count'))
    notes.push(
      after('below')
        ? 'Three more people live off the public paths.'
        : 'The total is right. Oat still wants to know who mended her patch.',
    );
  if (after('compact'))
    notes.push(
      s.witness
        ? 'Tansy may go in alone. No address goes on the public board.'
        : 'Three places, no address. We have agreed to meet outside.',
    );
  if (complete) notes.push('Thirteen came in. The hill has a way out for a gatekeeper now.');
  return {
    title: chapters[k][1],
    progress: complete
      ? 'The rain has passed'
      : k < index.cloth
        ? 'The first shower'
        : k < index.cut
          ? 'Up the public paths'
          : k < index.below
            ? 'High water'
            : 'Under the landing',
    complete,
    tasks: task ? [{ ...task, id: away ? act(s) : 'fence' }] : [],
    notes: notes.slice(-4),
  };
}
