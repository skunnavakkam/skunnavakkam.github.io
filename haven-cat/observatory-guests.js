import {
  at,
  box,
  disc,
  cyl,
  steel,
  pin,
  egg,
  hoop,
  rod,
  tube,
  brass,
  cream,
  old,
  dark,
  ruby,
  shade,
  weld,
  flat,
} from './observatory-art.js';
import { ids } from './observatory-book.js';
const { PI, sin } = Math;
// A late party in the space under a seat. No marker. A conversation
// in their own register can change who turns up in the audience.
function vole(parent, sister, hat = false) {
  const g = at(0, 0, 0, 0, parent);
  const fur = flat(hat ? 0xc49363 : sister ? 0xb77e58 : 0xaa9b91);
  const nose = flat(0x703d38);
  const black = flat(0x190e14, { roughness: 0.249 });
  const linen = cream(),
    coat = sister ? ruby() : flat(0x347968);
  shade(g, 0, 0, 0, 0.182, 0.176);
  egg(g, 0, 0.039, 0, 0.037, 0.042, 0.036, fur);
  egg(g, 0, 0.035, 0.021, 0.029, 0.036, 0.018, linen);
  egg(g, 0, 0.082, 0.003, 0.041, 0.034, 0.039, fur, 16);
  egg(g, 0, 0.072, 0.031, 0.029, 0.017, 0.024, linen);
  egg(g, 0, 0.079, 0.052, 0.008, 0.006, 0.006, nose);
  hoop(g, 0, 0.059, 0.003, 0.031, 0.008, coat, true, 12);
  for (const sign of [-1, 1]) {
    const x = sign * 0.021;
    disc(g, sign * 0.033, 0.101, 0.002, 0.014, 0.011, fur, 10);
    disc(g, sign * 0.033, 0.101, 0.008, 0.009, 0.004, nose, 12);
    egg(g, x, 0.087, 0.032, 0.007, 0.008, 0.006, black, 10);
    egg(g, x - 0.0017, 0.089, 0.038, 0.0022, 0.0022, 0.001, linen, 8);
    egg(g, x * 0.81, 0.008, 0.017, 0.012, 0.008, 0.024, old());
    egg(g, x * 1.45, 0.038, 0.026, 0.011, 0.013, 0.019, fur);
    rod(g, [x, 0.074, 0.047], [sign * 0.061, 0.076, 0.058], 0.0006, dark());
  }
  if (hat) {
    const cap = at(0, 0.108, 0.004, 0, g);
    cap.rotation.z = -0.073;
    cyl(cap, 0.105, 0.102, 0.007, brass(), 0, 0, 0, 24);
    cyl(cap, 0.107, 0.105, 0.009, steel(), 0, 0.003, 0, 24);
    cyl(cap, 0.049, 0.061, 0.035, steel(), 0, 0.011, 0, 18);
    cyl(cap, 0.055, 0.061, 0.013, ruby(), 0, 0.011, 0, 18);
    pin(cap, 0, 0.018, 0.061, 0.011, brass());
  } else if (sister) {
    box(g, 0.053, 0.028, 0.002, coat, 0, 0.024, 0.043);
    box(g, 0.047, 0.024, 0.002, linen, 0, 0.026, 0.044);
    box(g, 0.042, 0.006, 0.002, old(), 0, 0.038, 0.045);
    egg(g, -0.022, 0.111, 0.019, 0.009, 0.007, 0.007, coat);
    egg(g, -0.011, 0.114, 0.019, 0.009, 0.006, 0.006, coat);
  } else {
    tube(g, [0.022, 0.052, 0.041], [0.04, 0.056, 0.082], 0.005, 0.016, brass());
    disc(g, 0.04, 0.056, 0.081, 0.012, 0.008, dark(), 18);
  }
  return weld(g);
}
function family(a) {
  const party = at(2.481, 0.002, 5.016, 0, a.live);
  const washer = at(0, 0, 0, 0, party);
  hoop(washer, 0, 0, 0, 0.021, 0.005, brass(), true, 16);
  const girl = vole(party, true),
    boy = vole(party, false),
    pupil = vole(party, false, true);
  girl.position.set(0.089, 0, 0);
  boy.position.set(-0.089, 0, 0);
  girl.rotation.y = -PI + 0.503;
  boy.rotation.y = PI - 0.543;
  a.animate((dt, t) => {
    const { ticket, step } = a.s;
    const active = a.props.toss;
    party.visible = !!active || step === ids.finale;
    pupil.visible = !active && !ticket;
    boy.visible = girl.visible = !pupil.visible;
    if (!party.visible) return;
    const down = active || a.props.coda;
    const helper = !a.props.coda && ticket === 'crew' && !active;
    const joined = ticket === 'seat' && !active;
    party.position.set(2.481, down ? 0.002 : 0.456, active ? 5.016 : down ? 4.914 : 4.821);
    party.scale.setScalar(active ? 1 : 1.316);
    girl.position.y = 0.001 + 0.002 * sin(t * 4.096);
    if (helper) boy.position.set(-0.068, -0.344, 0.109);
    else boy.position.set(-0.089, 0.001 + 0.002 * sin(t * 4.421 + 0.993), 0);
    boy.rotation.y = PI - (active ? 0.542 : joined ? 0.118 : 0.165);
    girl.rotation.y = -PI + (active ? 0.503 : 0.121);
    const arrival = a.props.coda?.give;
    pupil.position.set(-0.036, 0.001 + 0.003 * sin(3.108 * t), 0);
    pupil.rotation.y = PI + 0.216;
    if (arrival != null) {
      const step = Math.max(0, Math.min(1, (t - arrival - 0.615) / 0.695));
      pupil.position.z -= 0.071 * step;
      pupil.position.y += 0.011 * Math.abs(sin(step * PI * 2));
      pupil.rotation.y -= 0.131 * step;
      boy.position.x += 0.046 * step;
      boy.position.z -= 0.071 * step;
      boy.position.y += 0.011 * Math.abs(sin(step * PI * 2));
      boy.rotation.y += 0.143 * step;
      girl.rotation.y += 0.203 * step;
    }
    washer.visible = !!active;
    washer.position.set(0, 0.008 + 0.092 * Math.max(0, sin(t * 3.151)), -0.061);
    washer.rotation.x = washer.position.y > 0.016 ? t * 8.0 : 0;
  });
}
export function guests(r) {
  const { a, site, say, ask, save } = r;
  family(a);
  const open = (s) => s.step >= ids.seats && s.step <= ids.credit && !s.ticket;
  const hide = () => {
    a.props.toss = false;
  };
  a.rest.push(hide);
  // A meow gets a clink in reply. A squeak underneath gets an answer.
  site(open, 'large', 'A clink', () => a.score.instrument(3, 1.7, 0.375, 0.281, 0.26), {
    call: true,
    when: () => a.p.form === 'cat' && a.pos[2] > 0.331,
    range: 0.53,
  });
  site(
    open,
    'small',
    'A shared ticket',
    (s) => {
      a.props.toss = true;
      a.photo([2.481, 4.634, 0.088], [2.481, 5.018, 0.071], 38, 61);
      a.shot.observer = true;
      const boy = 'A small vole',
        girl = 'A smaller vole';
      say(
        [
          [boy, 'Nine times. You win. You have to go.'],
          [girl, 'Best of nineteen.'],
          ['You', 'A brass washer rolls out of the dark. Two paws grab for it.'],
          [boy, 'We’ve only got one ticket for tonight. My sister should have it. I don’t even like boats.'],
          [girl, 'He’s been practising the foghorn for six weeks.'],
          ['You', 'You’re both trying to lose.'],
          [boy, 'The washer doesn’t seem to understand.'],
        ],
        () =>
          ask(
            'You',
            'They’ve worn quite a little hollow in the carpet.',
            [
              ['seat', 'Have my ticket. I can stand.'],
              ['crew', 'Does the foghorn need a ticket?'],
              ['wait', 'Leave them to it'],
            ],
            (key) => {
              if (key === 'wait') {
                hide();
                return;
              }
              s.ticket = key;
              save();
              say(
                key === 'seat'
                  ? [
                      [girl, 'Thank you. Which seat?'],
                      ['You', 'This one. Make as much noise as you like.'],
                      [boy, 'Is that in writing anywhere?'],
                    ]
                  : [
                      [boy, 'It only needs a place to stand.'],
                      [girl, 'I’ll listen from the top. He can signal from underneath.'],
                      [boy, 'Oh. I was going to do it anyway. I didn’t know it could be my job.'],
                    ],
                hide,
              );
            },
          ),
      );
    },
    { call: true, range: 0.412, priority: 0.876, when: () => a.p.form === 'rat' && a.pos[2] < 0.196 },
  );
}
