// The three envelopes are closed in the post. Their addresses, and the
// life which Plover thought she was going to have, are on the outside.
import { at, box, flat, paint, laid, dice } from './shore-art.js';
import { stations } from './shore-currents.js';
import { view } from './shore-company.js';
import { perching } from './shore-post.js';
const { PI } = Math;
const [u, h, v] = perching;
const school = stations[0].h;
export const captain = () => view([u - 0.822, h + 0.693, v + 0.884], [u - 0.048, h + 0.394, v + 0.013], 40);
const discussion = () => view([143.71, 2.863, -15.757], [145.319, 3.087, -16.933], 42);
const seat = () => view([144.721, 2.978, -15.674], [144.121, 2.859, -14.493], 38);
const balloons = () => view([141.883, 4.532, -14.223], [143.216, 4.413, -19.26], 61);
const shelf = () => view([145.692, school + 1.271, -16.464], [147.029, school + 1.126, -16.613], 49);
const post = 'Captain Plover';
const home = (a) => a.s.moored === 3 && !!a.s.iris && !!a.s.shipWish;
export const stationsInk = ['#a94128', '#2d6274', '#806331'];
const data = [
  [
    'Red Ark',
    'At my first curtain call',
    '“I shall have to practise being surprised. There is a way of putting one wing to the side of the face.”',
  ],
  [
    'Tin Light',
    'After my first night watch',
    '“I can stay awake longer than my mother and I am quite sure it will be a great deal easier on a night when there’s a storm.”',
  ],
  [
    'Westbound',
    'When I have crossed the sea',
    '“I shall drop my last little piece of bread in the water and walk about on the firm ground until I learn to like it.”',
  ],
];
const letters = [
  '“Dear Plover, I hope you took mother with you. She doesn’t clap so you’ll know she’s there by the silence.”',
  '“Dear Keeper of Tin Light, please tell me if there are any stars in the sea. Tell the truth. I have a bet on.”',
  '“Dear Captain, if you can see my house from the other side, please say so plainly. I don’t want to move away unless I can look back.”',
];
function writing(c, w, h, index) {
  const ink = stationsInk[index],
    r = dice(45 + index);
  c.fillStyle = ['#f2daad', '#ead6b0', '#f8e3b7'][index];
  c.fillRect(0, 0, w, h);
  for (let j = 0; j < 587; j++) {
    c.fillStyle = r() < 0.62 ? '#edcf98' : '#e4c18a';
    c.fillRect(r() * w, r() * h, r() * 2, 1 + r());
  }
  c.lineWidth = 3;
  for (let j = 0; j < 21; j++)
    for (const d of [0, 1]) {
      c.fillStyle = j % 2 ? '#c35132' : '#416774';
      c.save();
      c.translate(23 + 48 * j, d ? h - 22 : 12);
      c.rotate(-0.274);
      c.fillRect(0, 0, 26, 13);
      c.restore();
    }
  c.textAlign = 'center';
  c.fillStyle = ink;
  c.font = 'bold 37px Georgia,serif';
  c.fillText('GULL   POST', 183, 112);
  c.font = 'italic bold 98px Georgia,serif';
  c.fillText('Plover', w * 0.5, h * 0.457);
  c.font = 'italic 57px Georgia,serif';
  c.fillText(data[index][1], w * 0.5, h * 0.696, w * 0.834);
  c.font = 'bold 44px Georgia,serif';
  c.fillText(data[index][0], w * 0.5, h * 0.874);
  c.save();
  c.translate(908, 124);
  c.rotate(0.053);
  c.fillRect(-65, -74, 138, 154);
  c.strokeStyle = '#f7e0b9';
  c.strokeRect(-58, -67, 123, 139);
  c.beginPath();
  c.arc(-4, -9, 32, 0, Math.PI * 2);
  c.stroke();
  c.font = 'bold 26px Georgia,serif';
  c.fillStyle = '#f2dcaf';
  c.fillText('C  2', 2, 55);
  c.restore();
  c.beginPath();
  c.arc(815, 118, 76, 0, 2 * PI);
  c.lineWidth = 6;
  c.strokeStyle = '#413c31';
  c.stroke();
  c.save();
  c.translate(815, 118);
  c.rotate(-0.353);
  c.fillStyle = '#413c31';
  c.font = 'bold 26px Georgia,serif';
  c.fillText('MAY  9', 0, 9);
  for (const j of [-1, 1]) {
    c.beginPath();
    c.moveTo(-81, j * 24);
    c.lineTo(81, j * 24);
    c.stroke();
  }
  c.restore();
}
export function envelope(parent, index, x, y, z, w = 0.432, yaw = 0) {
  const local = at(x, y, z, yaw, parent);
  const ink = paint('post-envelope' + index, 1032, 556, (c, w, h) => writing(c, w, h, index), 0.347);
  box(local, w, 0.009, w * 0.542, flat(0xe5c485), 0, -0.009, 0);
  laid(local, 0, 0.003, 0, w, w * 0.54, ink);
  return local;
}
function arrive(a) {
  const { s } = a;
  if (!home(a))
    return a.say([
      [
        post,
        'No rowing boat, no letters. The last time I let a guest carry mail home in his mouth he sneezed and we had to wait for low water.',
        captain,
      ],
    ]);
  a.say(
    [
      ['Gull Post', 'A large gull in the smallest cap on the bay is going through an empty mailbag.', discussion],
      [
        post,
        'A word of advice. When you find a free stamp on the pavement it may already have a very long letter attached.',
        captain,
      ],
      ['Tuck', 'Has my stamp come?', seat],
      [
        post,
        'A kitten wrote to ask me to forward a letter to himself when he grows up. As far as I can ascertain there’s no such date.',
      ],
      ['Tuck', 'Fair enough. I’ll ask you again when I get there.'],
      [
        post,
        'You can specify a place instead. I have three of my own waiting round the bay on just that arrangement. All comfortably overdue.',
        shelf,
      ],
      ['You', 'Who’s supposed to deliver them?'],
      [
        post,
        'I am. But it isn’t the same opening your own post office box, is it? No little inconvenience. Nobody’s feet to hear coming up the path.',
        captain,
      ],
    ],
    () =>
      a.ask(
        post,
        'Would you be so good as to bring me the letters? There’s a free ascent for one small person.',
        [
          ['post', 'Lend me your wings.'],
          ['later', 'I’ll have to get a bit smaller first.'],
        ],
        (id) => {
          if (id !== 'post') return;
          s.mail = 1;
          a.save();
          a.say([
            [
              post,
              'At Red Ark ask at the stage. At Tin Light find the watchman’s box. The last one’s at Westbound. There’s a chart inside the basket.',
              balloons,
            ],
            ['Tuck', 'I’ll stay here and write mine. If it’s about growing up I can use all my best words.', seat],
            [
              post,
              'Go up a little to blow east. A little higher for north. Then west. At the very top you’ll come south. Pull the drag rope if you need to stop.',
              balloons,
            ],
            [
              post,
              'Oh, and a very important thing. Do read the outsides if you like, but save all the insides for me.',
            ],
          ]);
        },
        captain,
      ),
  );
}
const now = () => {
  return [
    [post, 'I didn’t expect you back so quickly.', captain],
    ['You', 'Your clocks are all very good, for a small post office.'],
    [post, 'No. It’s just that it’s been thirty-four years since I expected any of these.'],
  ];
};
function returned(a) {
  const { s } = a;
  if (!s.dispatch)
    return a.say(
      [
        ...now(),
        ['Tuck', 'It says “When I have crossed the sea.” Did you?', seat],
        [
          post,
          'Three miles of it. Very often. You’ll be wanting to know about the theatre and the lighthouse as well.',
          captain,
        ],
        ['You', 'If you like.'],
        [
          post,
          'I got the job of keeping the light and gave it up again for the stage. I had one line in a play and gave that up for the sea.',
        ],
        [
          post,
          'I came back here to make sure I got the letters. Then there was a situation vacant and the pay was regular.',
        ],
        ['Tuck', 'Didn’t you write one for the postmistress?'],
        [post, 'I didn’t know I was going to be a postmistress.'],
      ],
      () =>
        a.ask(
          'Tuck',
          'It would be an awful shame if they went back after all that. What shall we put on them?',
          [
            ['post', '“Forward to Gull Post.”'],
            ['home', '“The return address is the same.”'],
            ['keep', 'Leave them alone. She can choose.'],
          ],
          (id) => {
            s.dispatch = id;
            s.mail = 2;
            a.save();
            returned(a);
          },
          seat,
        ),
    );
  const opener =
    s.dispatch === 'post'
      ? 'Forwarded. I admire the way you apply the rules to circumstances nobody at the office could possibly have anticipated.'
      : s.dispatch === 'home'
        ? 'Return to sender. That would be me. I do look rather different, but my handwriting hasn’t improved at all.'
        : 'Three sealed letters to three quite different birds. Fortunately I know all of them very well.';
  if (s.mail === 2) {
    a.say(
      [
        [post, opener, captain],
        [post, 'I’ll just open this one. You can listen if you like. It’s from someone I used to know.'],
        ['Red Ark', letters[0], shelf],
        [post, 'She was there. Oh, she was very quiet.', captain],
        ['Tin Light', letters[1], shelf],
        [
          post,
          'There are. When you throw something over the side, the water lights up in little green pinpricks.',
        ],
        ['Westbound', letters[2], shelf],
        [
          post,
          'Halfway across I realised I had a lot of practice flying back to where I started. Very little at starting anywhere else.',
          captain,
        ],
        ['Tuck', 'And you needed to tell people things.'],
        [post, 'Did I ever.'],
      ],
      () => {
        s.mail = 3;
        a.save();
        letter(a);
      },
    );
  } else letter(a);
}
function letter(a) {
  const { s } = a;
  if (s.mail >= 4)
    return a.say([
      [
        post,
        'The job’s difficult when it comes to the future. Very hard to weigh. And you never know what’s fragile.',
        captain,
      ],
      [
        'Tuck',
        'I can tell you my letter cost one sixth of a stamp and it’s going to an address nobody can get to from here.',
        seat,
      ],
    ]);
  a.ask(
    'Tuck',
    'I wrote three. I only have one stamp.',
    [
      ['swim', '“When you have a whole day free.”'],
      ['fear', '“If she gets ill again.”'],
      ['birthday', '“On a perfectly ordinary morning.”'],
    ],
    (id) => {
      s.send = id;
      s.mail = 4;
      a.save();
      const words = {
        swim: 'Dear Tuck. We found out you could lie on your back in a boat. I hope you’ve remembered.',
        fear: 'Dear Tuck. It’s all right to go to bed when somebody else is sitting with her. In case you’ve forgotten how, you can start with your eyes shut.',
        birthday:
          'Dear Tuck. A bird has read me a letter she kept for thirty-four years. Her mother came to see the play.',
      }[id];
      a.say([
        ['Tuck', words, seat],
        [post, 'This is a very short letter.', captain],
        ['Tuck', 'Could I tear the stamp up and send the other two?'],
        [post, 'The post office will advance you an envelope. All three letters may travel at the same rate.'],
        ['Tuck', 'What’s his address, then?'],
        [post, 'Same as yours, with the privilege of forwarding.'],
      ]);
    },
    seat,
  );
}
function greeting(a) {
  const { s } = a;
  if (!s.mail) return arrive(a);
  if (!home(a) && s.mail >= 4)
    return a.say([[post, 'Remember to include the postcode when you move into the future.', captain]]);
  if (s.stamps === 7 && home(a)) return returned(a);
  if (!home(a))
    return a.say([
      [
        post,
        'Look at it this way. If all the letters arrived on time I’d only get one trip out of them.',
        captain,
      ],
    ]);
  const open = data.filter((_, i) => !(s.stamps & (1 << i))).map((x) => x[0]);
  const msg = open.length === 3 ? 'Red Ark, Tin Light and Westbound' : open.join(' and ');
  a.say([
    [
      post,
      'Still expecting word from ' +
        msg +
        '. Nobody comes to the office on a Saturday. It’s the perfect time for flying.',
      captain,
    ],
    [
      post,
      'Try the chart in the basket when you get up to the winds. You can see every postal address in the bay.',
      balloons,
    ],
  ]);
}
function stamp(a, i, shot) {
  const { s } = a;
  const [where, caption, note] = data[i];
  const seen = !!(s.stamps & (1 << i));
  if (!s.mail) return;
  if (seen) return a.say([[where, '“For Plover. ' + caption + '.”', shot]]);
  s.stamps |= 1 << i;
  a.save();
  a.say([
    [where, 'The envelope is addressed to Plover. “' + caption + '.”', shot],
    ['On the outside', note, shot],
    [
      'The mailbag',
      s.stamps === 7
        ? 'Three little packets with the same handwriting and the same date. They rustle all the way back to the balloon.'
        : 'The letter goes into a dry pocket. Nobody’s opened it yet.',
    ],
  ]);
}
export function correspondence(a) {
  a.stamp = (...args) => stamp(a, ...args);
  a.action(u - 0.196, h + 0.227, v, 'Speak to the postmistress', () => greeting(a), {
    radius: 1.564,
    quiet: true,
    free: true,
    below: 1.113,
  });
  const prev = a.islander,
    talk = a.street;
  a.islander = (name, port, reset) => {
    if (port !== 3 || name !== 'Tuck') return prev?.(name, port, reset);
    const f = a.friends.Tuck;
    f.place('waiting', [144.194, -14.397, school + 0.423, 2.287]);
    f.fixed = true;
    return true;
  };
  a.street = (name) => {
    if (name !== 'Tuck' || !home(a) || a.helm.out) return talk?.(name);
    const { s } = a;
    if (s.stamps === 7 && s.mail === 3) letter(a);
    else if (s.mail === 4)
      a.say([
        [
          'Tuck',
          'It’s very easy to be generous with somebody else’s stamps. I’ll tell you one thing. She didn’t say she’d charge me for the envelope.',
          seat,
        ],
      ]);
    else if (!s.mail)
      a.say([
        [
          'Tuck',
          'I wrote ahead to see if they’d let me use the post. I didn’t send the money because I wanted to know what they’d charge.',
          seat,
        ],
        ['You', 'Did you put a stamp on the first letter?'],
        ['Tuck', 'Ah.'],
      ]);
    else
      a.say([
        [
          'Tuck',
          'If I write a very small hand I expect I’ll have quite a lot to say. Is “sea” short for anything?',
          seat,
        ],
      ]);
    return true;
  };
}
