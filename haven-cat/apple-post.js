import { work } from './chapters.js';
import { clack, chime } from './sound.js';
import { mount, shot } from './workbench.js';
import { caseAt, compare, recall, fruitNo, heavy, none, supported, groups } from './post-weigh.js';
import { keyAt, faceZ, logZ } from './post-enamel.js';

// Arrow keys and a tap operate the same toggles. During a weigh-in
// the latch holds the trays still until the needle has settled.
function tend(r, s) {
  const { x: X, y: Y, z: Z } = s.point,
    model = s.obj.g.userData.post;
  const truth = caseAt(r.data.seed);
  const book = recall(r.w, truth);
  const fz = Z + 0.034;
  const panAt = (i) => Number(book.row[i]);
  const groupsAt = () => groups(book.row);
  const resetWord = ['Set on left', 'Move to right', 'Put back'];
  const job = {
    current: 0,
    locked: false,
    opening: false,
    prove: -1,
    reading: false,
    time: 0,
    sign: null,
    message: '',
    book,
    page: 0,
    moveLabel: 'Arrows to choose',
    frame(aspect) {
      const v = shot(X, Y + 0.66, fz - faceZ, 2.037, 1.464, 1.388, aspect);
      v.eye.x = X;
      v.eye.z = v.focus.z - 2.037;
      return v;
    },
    pick(ray) {
      const dist = (fz - (this.reading ? logZ : faceZ) - ray.origin.z) / ray.direction.z;
      if (dist < 0) return;
      return keyAt(this, X - ray.origin.x - ray.direction.x * dist, ray.origin.y + ray.direction.y * dist - Y);
    },
    shift(dx, dy) {
      const i = this.current;
      if (this.reading) return 12 + ((i - 12 + dx + dy + 3) % 3);
      if (i === 15) return dy === 1 ? 5 : 13;
      if (this.prove >= 0) return dy ? 15 : 12 + ((i - 12 + dx + 3) % 3);
      if (i >= 12) {
        if (dy < 0) return 6 + (i - 12) * 2 + 1;
        if (dy > 0) return 15;
        return this.opening ? 13 : 12 + ((i - 12 + dx + 3) % 3);
      }
      if (dx) return (i < 6 ? 0 : 6) + (((i % 6) + dx + 6) % 6);
      if (dy < 0) return i < 6 ? 15 : i - 6;
      return i < 6 ? i + 6 : this.opening ? 13 : 12 + Math.floor((i - 6) / 2);
    },
    caption() {
      const i = this.current;
      if (this.reading)
        return ['Postal record', 'Left and right by weight', ['Earlier', 'Close', 'Later'][i - 12]];
      if (i === 15) return ['Book of weights', this.message, 'Read'];
      if (this.prove >= 0)
        return [
          'Apple ' + (this.prove + 1),
          this.message || 'Which way does it differ?',
          ['Lighter', 'Cancel', 'Heavier'][i - 12],
        ];
      if (this.opening)
        return [
          i < 12 ? 'Apple ' + (i + 1) : 'Return to the scales',
          this.message || 'Which seal is ours?',
          i < 12 ? 'Choose' : 'Back',
        ];
      const response =
        this.message ||
        (this.sign != null ? ['Right is heavier', 'They balance', 'Left is heavier'][1 + this.sign] : '');
      const verb = i < 12 ? resetWord[panAt(i)] : ['Clear both pans', 'Weigh', 'Open a seal'][i - 12];
      const title = i < 12 ? 'Apple ' + (i + 1) : 'Apple Post';
      return [title, response || 'Left, right, then off', verb];
    },
    draw() {
      model.draw(this);
    },
    load(row) {
      this.sign = null;
      book.row = r.w.load = row;
      r.ctx.save();
    },
    use(device) {
      const i = this.current;
      this.message = '';
      if (this.reading) {
        const pages = Math.max(1, Math.ceil(book.log.length / 7));
        if (i === 13) {
          this.reading = false;
          this.current = this.before;
        } else this.page = (this.page + i - 13 + pages) % pages;
        clack(0.262);
      } else if (i === 15) {
        this.before = i;
        this.page = Math.max(0, Math.ceil(book.log.length / 7) - 1);
        this.reading = true;
        this.current = 13;
        clack(0.286);
      } else if (this.opening) {
        if (i === 13) {
          this.current = this.prove < 0 ? 14 : this.prove;
          if (this.prove < 0) this.opening = false;
          this.prove = -1;
        } else if (i < 12) {
          this.prove = i;
          this.current = 13;
        } else {
          const index = this.prove + (i === 12 ? 12 : 0);
          const result = supported(book, index);
          if (result !== 'proved') {
            this.message =
              result === 'wrong' ? 'That contradicts the readings.' : 'Other seals still fit the readings.';
            this.current = 14;
            this.prove = -1;
            this.opening = false;
            clack(0.287);
          } else {
            r.d.lastPip = fruitNo(truth) + 1;
            r.d.heavyPip = heavy(truth);
            r.d.weighings = book.count;
            device.clear();
            chime(2);
            r.say(
              [
                ['Apple ' + r.d.lastPip, 'A little click. The two halves roll apart on the green baize.'],
                [
                  'Gilly',
                  book.count <= 3
                    ? 'Wait. That’s all? Can I keep the paper? The best I ever did was four.'
                    : 'Marl will want to see that. She says you can always do it in three. I’ve been trying since Tuesday.',
                ],
                ['You', 'Will you hold the bottom still?'],
                [
                  'Inside the shell',
                  heavy(truth)
                    ? 'A little brass tube, crammed to both ends with paper.'
                    : 'Where the brass tube should be there’s a reed. A fine slip of tissue is wound round it.',
                ],
                [
                  'In purple ink',
                  '“One excursion for the other occupant of Room Zero. Last train tonight. Take your seats at the end of the line.”',
                ],
                ['Gilly', 'I knew you’d want to go somewhere.'],
              ],
              () => r.done(s.i),
            );
            return;
          }
        }
      } else if (i < 12) {
        const pan = (panAt(i) + 1) % 3;
        if (pan && groupsAt()[pan - 1].length >= 6) this.message = 'That pan is full.';
        else {
          this.load(book.row.slice(0, i) + pan + book.row.slice(i + 1));
          clack(0.48);
        }
      } else if (i === 12) {
        this.load(none);
        clack(0.391);
      } else if (i === 13) {
        const v = compare(book, r.w, truth);
        if (v == null) {
          this.message = 'Use the same number on each pan.';
        } else {
          this.sign = v;
          this.locked = true;
          this.time = 0;
          r.ctx.save();
          clack(0.539);
        }
      } else {
        this.opening = true;
        this.current = 0;
        clack(0.36);
      }
      this.draw();
    },
    update(dt) {
      if (!this.locked) return;
      this.time += dt;
      if (this.time >= 0.758) {
        this.locked = false;
        clack(0.189);
      }
      model.animate(this);
    },
    stop() {
      model.draw();
    },
  };
  return mount(r, job);
}
export function balanceMail(cast) {
  let device;
  return work(
    'Find the clerk’s apple in Room 2',
    'innFruit',
    'applePost',
    {
      mail: true,
      label: 'Work the balance',
      note: (r) =>
        'The clerk’s seal was on apple ' +
        r.d.lastPip +
        ', the ' +
        (r.d.heavyPip ? 'heavy' : 'light') +
        ' one. Inside, an invitation in purple ink.',
      use(r, s) {
        device = tend(r, s);
      },
      frame: () => device?.frame,
      stop() {
        device?.clear();
        device = null;
      },
    },
    { radius: 1.37, cast, settle: (r) => (r.d.heavyPip ? 0 : 1) },
  );
}
