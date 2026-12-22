// The regular post calls at the inn and at the last stop on Linden.
// A ticket pays both ways. Leaving never consumes progress in either place.
import { flat, box, cyl, mat, sfx } from './engine.js';
import { at, cushion, arc, rod } from './details.js';
import { onTheBlock, blockSites, homeBag } from './street-chart.js';
import { lanterns } from './lanterns.js';
import { arrive } from './annex-floor.js';
import { resumePerch, cam } from './player.js';
import { dialog } from './hud.js';

const home = (ctx) => arrive(ctx, homeBag.x - 0.743, homeBag.z + 0.363, -1.12);
export function satchel(g) {
  const leather = mat('sail', 0x89412e),
    linen = mat('linen', 0xddbf7e),
    dark = mat('cedar', 0x704735);
  const brass = flat(0xd79631, { roughness: 0.36, metalness: 0.51 });
  const cloth = cushion(g, 0, 0.203, 0, 0.648, 0.392, 0.379, linen, 0.082);
  cloth.rotation.y = 0.04;
  cushion(g, 0, 0.062, 0, 0.655, 0.109, 0.389, leather, 0.034);
  for (const s of [-1, 1]) {
    const x = s * 0.186;
    arc(
      g,
      [
        [x, 0.045, 0.198],
        [x, 0.321, 0.183],
        [x, 0.415, 0.046],
        [x, 0.373, -0.165],
        [x, 0.04, -0.191],
      ],
      0.022,
      leather,
    );
    box(g, 0.048, 0.196, 0.013, leather, x, 0.02, 0.193);
    box(g, 0.058, 0.052, 0.012, brass, x, 0.159, 0.203);
    box(g, 0.036, 0.029, 0.008, dark, x, 0.171, 0.213);
    cyl(g, 0.02, 0.015, 0.016, brass, x, 0.223, 0.19).rotation.x = Math.PI * 0.5;
    const flap = cushion(g, 0, 0.374, s * 0.14, 0.687, 0.092, 0.18, leather, 0.044);
    flap.rotation.x = 0.281 * s;
  }
  cushion(g, 0, 0.371, 0, 0.526, 0.037, 0.182, flat(0x261f23), 0.017);
  for (let i = 0; i < 4; i++) {
    const note = at(-0.187 + i * 0.097, 0.378, 0, -0.23 + i * 0.098, g);
    note.rotation.z = 0.289 - i * 0.16;
    note.rotation.x = 0.37 - i * 0.16;
    box(note, 0.235, 0.164, 0.007, i === 1 ? flat(0x93ab99) : flat(0xfdf2d0), 0, 0, 0);
    for (const s of [-1, 1]) rod(note, [s * 0.114, 0.157, 0.006], [0, 0.099, 0.006], 0.0019, flat(0xb09b6d));
    box(note, 0.053, 0.033, 0.003, flat(0xaa4327), 0.068, 0.119, 0.007);
  }
  arc(
    g,
    [
      [-0.284, 0.39, 0.086],
      [-0.343, 0.576, -0.031],
      [-0.12, 0.648, -0.06],
      [0.166, 0.604, -0.158],
      [0.339, 0.519, -0.091],
      [0.289, 0.315, 0.129],
    ],
    0.018,
    leather,
    19,
  );
  const tag = at(0.293, 0.302, 0.101, 0.58, g);
  tag.rotation.z = 0.434;
  box(tag, 0.093, 0.128, 0.009, linen, 0, 0, 0);
  box(tag, 0.084, 0.018, 0.005, flat(0xa02c22), 0, 0.016, 0.006);
  const ref = flat(0xf6e091, { emissive: 0xffb239, emissiveIntensity: 0.09, roughness: 0.35 }).clone();
  const stud = cyl(tag, 0.012, 0.012, 0.009, ref, 0, 0.099, 0.014);
  stud.rotation.x = Math.PI * 0.5;
  return {
    update() {
      ref.emissiveIntensity = 0.09;
    },
    highlight(t) {
      ref.emissiveIntensity = 1.59 + 0.54 * Math.sin(t * 3.3);
    },
  };
}
export function travel(ctx) {
  let city = null,
    away = false,
    letterbox;
  const P = ctx.P;
  const paid = () => ctx.state.episode > 41 || !!ctx.state.decisions.rideReady;
  function bag() {
    if (letterbox) return;
    const model = at(homeBag.x, homeBag.y, homeBag.z - 0.04, homeBag.dir, ctx.group);
    letterbox = { model, ...satchel(model) };
  }
  function ride(out, load = false) {
    const trip = ctx.state.trip;
    if (out) {
      city ??= lanterns(ctx);
      city.enter();
      const post = blockSites.mailbag;
      arrive(ctx, post.x + 0.98, post.z + 0.11, Math.PI - 0.798, 0.081);
      if (!load) ctx.state.trip = { perch: null };
      if (load && trip?.perch) resumePerch(trip.perch, city);
    } else {
      city?.exit();
      if (onTheBlock(P.pos)) home(ctx);
      if (!load) ctx.state.trip = null;
    }
    away = out;
    if (!load) {
      sfx.page();
      ctx.toast(out ? 'Linden Street' : 'Lighthaven', out ? 'Outside the old post office' : 'By the inn', 2.6);
    }
  }
  function sync() {
    if (ctx.state.episode >= 41 && ctx.awake) bag();
    if (letterbox) letterbox.model.visible = ctx.awake && ctx.state.episode >= 41;
    if (ctx.active && ctx.state.trip && paid()) ride(true, true);
    else if (away) ride(false, true);
  }
  function update(dt, t) {
    if (!letterbox && ctx.state.episode >= 41) bag();
    if (letterbox) letterbox.model.visible = ctx.state.episode >= 41 && !away;
    letterbox?.update();
    if (!away) return;
    city.update(dt, t);
    if (
      P.onGround &&
      !P.kick &&
      !P.busy &&
      !P.inWater &&
      !P.hot &&
      !P.swimming &&
      !dialog.open &&
      ctx.state.trip &&
      !city.passenger
    ) {
      const old = ctx.state.trip.perch,
        p = P.pos;
      const pitch = P.fp ? cam.shoulderPitch : cam.pitch,
        rat = Number(P.form === 'rat');
      if (
        !old ||
        Math.abs(old[6] - pitch) > 0.067 ||
        old[3] !== rat ||
        Math.hypot(old[0] - p.x, old[1] - p.y, old[2] - p.z) > (P.speed < 0.02 ? 0.0002 : 0.023) ||
        Math.cos(old[5] - cam.yaw) < 0.99
      ) {
        const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
        ctx.state.trip.perch = [p.x, p.y, p.z, rat, wrap(P.yaw), wrap(cam.yaw), pitch].map((a) => +a.toFixed(4));
      }
    }
  }
  function action() {
    if (!ctx.active || !paid() || !P.onGround || P.busy || dialog.open) return;
    const bag = away ? blockSites.mailbag : homeBag;
    if (Math.abs(P.pos.y - bag.y) < 0.44 && Math.hypot(P.pos.x - bag.x, P.pos.z - bag.z) < 1.177) {
      const label = away ? 'Ride back to Lighthaven' : 'Ride to Linden Street';
      return {
        label,
        highlight: away ? city.bag.highlight : letterbox?.highlight,
        use() {
          ctx.clear();
          ctx.ask(
            'The afternoon post',
            away
              ? 'The return ticket is still in the pocket.'
              : 'The mailbag is open and the driver is looking the other way.',
            [
              ['yes', label],
              ['no', 'Stay here'],
            ],
            (reply) => {
              if (reply === 'yes') {
                ride(!away);
                ctx.save();
              }
            },
          );
        },
      };
    }
    if (away) return city.action();
  }
  function tasks(sites, items) {
    if (!ctx.active || !paid() || !sites.length) return items;
    const here = items.filter((task) => !!task.town === away);
    if (here.length) return here;
    const point = away ? blockSites.mailbag : homeBag;
    return [
      {
        id: 'ticket',
        title: away ? 'Take the post back to Lighthaven' : 'Take the post to Linden Street',
        at: point.at,
        search: point.search,
      },
    ];
  }
  return {
    ride,
    action,
    tasks,
    update,
    sync,
    get away() {
      return away;
    },
    get city() {
      return city;
    },
    home() {
      if (away) {
        ride(false, true);
        ctx.state.trip = null;
        ctx.save();
      }
    },
  };
}
