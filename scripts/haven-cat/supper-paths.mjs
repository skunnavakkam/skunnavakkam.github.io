// Inputs are first-person interactions, not direct state changes. The same
// paths drive the pure kitchen model and the browser's actual E actions.
export function parse(token) {
  const [, key, sector, rat, reply] =
    token.match(/^([a-zA-Z0-9]+)(?:~([0-9]+))?(@r)?(?:\.([A-Za-z0-9]+))?$/) ?? [];
  if (!key) throw Error('Bad test input ' + token);
  return { key, sector: sector ? Number(sector) : undefined, form: rat ? 'rat' : 'cat', reply };
}
export const cookUntil = [
  'pip dot wire wire wire wire wire share.pip',
  'shelf press~0 press~2 press~0 press~3 press~0 pip pip.offer',
  'pocket@r pull pull flip pull press dot.open',
  'fridge drawer grater~1 grater~0 grater~0 grater~1 grater~0 grater~1 grater~0 grater',
  'seat0 seat1 seat2 cup.cook2 sample0 sample1 sample2 sample1 cup.sign',
  'quorum glaze spoonRack glaze spoonRack pan glaze pan apple glaze dot.share',
  'pip dot roll roll roll@r zest zest jar.squeeze jar.serve',
  'pip dot quorum crown~1 crown~2 crown~4 crown~5 cup',
  'brace@r imprint pip carrier~1 carrier~2 carrier~1 carrier~3 carrier~1 carrier~5 dot.cook',
  'quorum iron iron~1 iron~2 iron~1 iron~0 iron~0 iron~0 iron~2 iron~0 iron~2 iron~1 serve',
  'pip pot3@r pot0 pot3 pot3 pot1 pot0 pot3 pot3 pot2 pot0 pot3 pip.serve',
  'pip dot loom~1 loom~0 loom~0 loom~1 loom~0 loom~0 loom.bake',
  'uncle pip dot buns~1 buns~0 buns~0 buns~0 buns~0 buns.first',
  'judge0 judge1 butter.seam arrow@r butter.go',
  'quorum mug cold.both quorum quorum.teach',
  'practice hand1 hand3 hand2 hand0 practice',
  'clasp cat cook0 cook1 cook2 tart~2 tart~4 tart~5 tart~7 tart~8 tart~10 tart~0.lift',
  'pip dot shelf@r tin~0 tin~3 testing.open',
  'pip pan pan~0 pan~0 pan~0 pan~0 pan~1 pan~1 pan~1 pan~0 pan~1 pan~1 pan~0 quorum',
  'place0 place1 place2 shelf@r shelf@r shelf@r.teach',
];
// Deliberately imperfect service. Lose the washing-up bet, pare with a
// blunt grater, scorch the crust and let a late pupil split Quorum's pie.
export const burnt = [
  'share.pip wire wire wire wire share.dot',
  'shelf press~0 press~0 press~0 press~2 press~0 press~3 press~0 pip pip.offer',
  'pocket@r flip flip pull pull flip pull press dot.open',
  'fridge drawer grater~0 grater.reset grater~1 grater~0 grater~1 grater~0 grater~0 grater~0 grater~0 grater.thin',
  'seat0 seat0.deal seat2 seat2.deal cup.cook1 sample1 sample2 sample0 cup.sign',
  'glaze pan glaze dot.share',
  'pip dot roll roll roll zest zest jar.squeeze jar.serve',
  'pip dot quorum crown~4 crown~6 cup',
  'brace@r carrier~3 carrier~4 carrier~0 carrier~5 dot.cook',
  'iron iron~1 iron~1 iron~1 iron~2 iron~1 serve.crumble',
  'pot3@r pot0 pot2 pot0 pot3 pot3 pot1 pot2 pot1 pot1 pot3 pot3 pot2 pip.serve',
  'pip dot place loom~0 loom~1 loom~0 loom~0 loom~1 loom~0 loom.bake',
  'uncle buns~0 buns~0 buns~0 buns~0 buns~0 buns.first',
  'judge0 judge1 butter.go arrow sugar butter.go',
  'quorum cold.him quorum quorum.eat',
  'practice hand0 hand2 hand3 hand1 practice',
  'clasp cat cook0 cook1 cook2 tart~2 tart~4 tart~5 tart~10 tart~0.lift',
  'pip dot testing testing.open',
  'pan pan~1 pan~1 pan~0 pan~0 pan~0 pan~0 quorum.eat',
  'shelf@r shelf@r shelf@r.quiet',
];
export const host = cookUntil.slice();
host[4] = 'seat1 seat1.deal cup.cook1 sample0 sample2 sample1 cup.sign';
host[5] = 'glaze spoonRack glaze dot.share';
host[6] = burnt[6];
host[7] = burnt[7];
host[13] = 'judge0 judge1 sugar sugar sugar sugar sugar sugar butter.go';
host[14] = 'quorum cold.me quorum quorum.host';
host[16] = 'clasp cat cook0 cook1 cook2 tart~2 tart~3 tart~5 tart~7 tart~8 tart~10 tart~0.lift';
host[17] = 'pip dot tin~0 tin~0 testing.open';
host[19] = 'shelf@r shelf@r shelf@r.early';
export const breakfast =
  'topping0 topping2 oven~0 oven~1 oven~0 oven~1 guest0 topping1 oven~1 oven~0 guest1 topping1 oven~1 oven~0 oven~0 guest2';
