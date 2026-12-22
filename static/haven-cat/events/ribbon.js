import {
  T,
  mesh,
  flat,
  stage,
  actor,
  shadow,
  horizontal,
  jumping,
  random,
  screenX,
  sin,
  cos,
  PI,
  clamp,
  lerp,
  damp,
  smoothstep,
  abs,
  max,
} from './stage.js';
import { sfx } from '../sound.js';
import { canvasTex } from '../engine.js';

// The conference program is a creased sheet, a little smaller than A4. The
// reverse is separately printed so its lettering never reads backwards.
let print;
function programCover(back) {
  const texture = canvasTex(384, 544, (g, w, h) => {
    g.fillStyle = '#fff0c6';
    g.fillRect(0, 0, w, h);
    const sea = '#1d5149',
      red = '#ac4025',
      ink = '#193f38';
    g.fillStyle = sea;
    g.fillRect(0, 0, w, 82);
    g.fillRect(0, h - 52, w, 52);
    g.lineWidth = 2;
    g.strokeStyle = '#ba8135';
    g.strokeRect(12, 12, w - 24, h - 24);
    g.textAlign = 'center';
    g.fillStyle = '#ffdf94';
    g.font = 'bold 34px Georgia,serif';
    g.fillText('L I G H T H A V E N', w / 2, 55);
    g.font = 'bold 16px sans-serif';
    g.fillText('B E R K E L E Y    •    C A', w / 2, h - 22);
    if (back) {
      g.fillStyle = red;
      g.font = 'italic bold 37px Georgia,serif';
      g.fillText('Garden sessions', w / 2, 141);
      ['Breakfast & coffee', 'Lightning talks', 'Cruxes over tea', 'Office hours', 'Evening tea'].forEach(
        (s, i) => {
          const y = 204 + i * 56;
          g.fillStyle = red;
          g.textAlign = 'left';
          g.font = 'bold 21px Georgia,serif';
          g.fillText(['8:30', '11:00', '4:00', '5:00', '8:00'][i], 38, y);
          g.fillStyle = ink;
          g.fillText(s, 119, y);
          g.fillRect(32, y + 14, w - 64, 1);
        },
      );
    } else {
      const sun = g.createLinearGradient(0, 112, 0, 377);
      sun.addColorStop(0, '#f4ac3e');
      sun.addColorStop(1, '#e96736');
      g.fillStyle = sun;
      g.beginPath();
      g.arc(w / 2, 248, 134, 0, PI * 2);
      g.fill();
      g.fillStyle = sea;
      g.beginPath();
      g.moveTo(43, 242);
      g.lineTo(72, 225);
      g.lineTo(181, 166);
      g.lineTo(189, 137);
      g.lineTo(203, 166);
      g.lineTo(340, 242);
      g.closePath();
      g.fill();
      for (let x of [77, 119, 255, 297]) g.fillRect(x, 234, 10, 102);
      g.fillRect(71, 315, 242, 17);
      g.fillRect(53, 339, 278, 9);
      g.fillStyle = ink;
      g.font = 'bold italic 48px Georgia,serif';
      g.fillText('Open House', 192, 424);
      g.fillStyle = red;
      g.font = 'bold 18px sans-serif';
      g.fillText('A   D A Y   O F   T A L K S', 192, 461);
    }
    const crease = g.createLinearGradient(0, h * 0.44, 0, h * 0.56);
    for (const [at, c] of [
      [0, '#41280a00'],
      [0.48, '#59390f39'],
      [0.51, '#fff8d751'],
      [1, '#fff8d700'],
    ])
      crease.addColorStop(at, c);
    g.fillStyle = crease;
    g.fillRect(0, h * 0.44, w, h * 0.12);
  });
  return flat(0xffffff, {
    map: texture,
    roughness: 0.9,
    emissive: 0xf9dcad,
    emissiveMap: texture,
    emissiveIntensity: 0.23,
  });
}
export function program(g) {
  print ??= [programCover(false), programCover(true)];
  const geo = new T.PlaneGeometry(0.199, 0.279, 5, 10);
  const root = mesh(g, geo, print[0]);
  const rear = mesh(root, geo.clone(), print[1]);
  rear.rotation.y = PI;
  function bend(t, s) {
    const front = geo.attributes.position,
      back = rear.geometry.attributes.position;
    for (let i = 0; i < front.count; i++) {
      const x = front.getX(i),
        y = front.getY(i);
      const curl =
        0.018 * cos(14 * y + t * 5) + 0.011 * sin(24 * y - t * 9 + x * 17) + 0.009 * cos(31 * x + t * 7);
      const fold = 0.032 * abs(y) + 0.009 * (y < -0.087 && x > 0.05 ? 1 : 0);
      const z = fold + s * curl;
      front.setZ(i, z);
      back.setZ(i + 5 - 2 * (i % 6), -z);
    }
    for (const part of [geo, rear.geometry]) {
      part.attributes.position.needsUpdate = true;
      part.computeVertexNormals();
    }
  }
  bend(0, 0);
  return { root, bend };
}
const anchor = [-4.204, 0.014, 8.643];
export const ribbon = {
  id: 'ribbon',
  location: 'Courtyard',
  anchor,
  radius: 1.13,
  prompt: 'Chase the loose pages',
  form: 'cat',
  pad: [
    ['KeyA', '◀'],
    ['KeyD', '▶'],
    ['Space', 'Pounce'],
  ],
  display(g) {
    const p = program(g),
      q = program(g),
      spot = shadow(g, 0.27, 0.37);
    q.root.position.set(-0.151, 0.008, 0.032);
    q.root.rotation.set(-PI / 2, 0, -0.19);
    return (t, f) => {
      const phase = (t % 6.4) / 6.4;
      const gust = f.ribbon ? 0 : Math.pow(Math.max(0, sin(phase * PI * 1.4)), 2);
      p.root.position.set(
        0.07 + gust * 0.187 * cos(phase * 10),
        0.015 + gust * (0.344 + 0.07 * sin(t * 4)),
        0.006 + gust * 0.163 * sin(phase * 7),
      );
      p.root.rotation.set(
        -PI / 2 + gust * (1.52 + 0.38 * cos(t * 3)),
        0.04 * gust + 0.59 * gust * sin(t * 2.4),
        0.34 + 0.27 * gust * sin(t * 4),
      );
      p.bend(t, Math.max(0.03, gust * 0.87));
      spot.position.set(p.root.position.x, 0.004, p.root.position.z);
      spot.material.opacity = 0.81 - 0.38 * gust;
    };
  },
  create() {
    const a = stage([-3.33, 0.016, 8.485, PI], [0, 1.028, 3.043], [0, 0.564, 0], 1.548, 48);
    const g = a.group,
      cat = actor(g),
      p = program(g),
      blob = shadow(g, 0.394, 0.31);
    const caught = Array.from({ length: 14 }, (_, i) => {
      const page = program(g).root;
      page.position.set(-1.23 + i * 0.013, 0.011 + i * 0.003, -0.386 + i * 0.004);
      page.rotation.set(-PI / 2, 0, 0.37 - 0.11 * i);
      page.visible = false;
      return page;
    });
    let t = 0,
      x = 0,
      y = 0,
      vx = 0,
      vy = 0,
      waiting = 0,
      jump = 0,
      yaw = 1.5;
    let timer, expert, goal, count, left, from, dest, land, flight, hover, age, won, aim, flash;
    let tx = 0,
      ty = 0.714,
      dx = 0,
      breeze = 0;
    function gust(first = false) {
      age = 0;
      from = tx;
      const sign = (tx > 0 ? -1 : 1) * (count > 2 && Math.random() < 0.19 ? -1 : 1);
      breeze = expert ? 0.85 + (0.15 * count) / goal : count / goal;
      dest = first ? 0.685 : random(0.34, 1.555) * sign;
      land = random(-1, 1) * (0.23 + 0.54 * breeze);
      flight = first ? 0.92 : random(1.06, 1.36) - breeze * 0.294;
      hover = expert ? 0.784 : count === 0 ? 1.68 : 1.34 - 0.49 * breeze;
      won = false;
    }
    function draw(dt) {
      cat.set(x, y, 0.143, yaw, dt, abs(vx), vy, 0, clamp(tx - x, -0.8, 0.8));
      p.root.visible = !won;
      p.root.position.set(tx, ty - 0.11, 0.055);
      p.root.rotation.set(
        -0.53 + 0.37 * cos(t * 3.17),
        0.61 * sin(t * 2.7),
        0.17 * sin(t * 4) - clamp(dx, -3, 3) * 0.156,
      );
      p.bend(t, 0.73);
      blob.visible = !won;
      blob.position.set(tx, 0.008, 0.021);
      blob.material.opacity = 0.78 * clamp(1.394 - ty * 0.559, 0.15, 0.85);
      for (let i = 0; i < caught.length; i++) caught[i].visible = i < count;
    }
    function begin(hard) {
      t = age = count = vx = vy = x = y = tx = jump = waiting = flash = 0;
      ty = 1.53;
      aim = null;
      expert = hard;
      goal = hard ? 14 : 10;
      timer = left = hard ? 32 : 29;
      gust(true);
    }
    function tick(dt, api) {
      t += dt;
      age += dt;
      if (expert || count > 0) left -= dt;
      flash -= dt;
      if (age > flight + hover) gust();
      const prev = tx;
      tx =
        lerp(from, dest, smoothstep(age, 0, flight)) +
        land * sin(PI * clamp((age - flight + 0.12) / (hover + 0.11), 0, 1)) +
        (0.12 + 0.19 * breeze) * sin(2 * PI * clamp(age / flight, 0, 1));
      tx = clamp(tx, -1.764, 1.764);
      ty =
        1.499 - (expert ? 0.642 : 0.699) * smoothstep(age, flight - 0.412, flight + 0.055) + 0.045 * cos(t * 4.1);
      if (won) ty += smoothstep(age, flight + hover - 0.494, flight + hover) * 0.88;
      dx = (tx - prev) / max(0.002, dt);
      let axis = horizontal(api);
      if (axis) aim = null;
      if (aim != null) axis = clamp((aim - x) * 5.55, -1, 1);
      vx = damp(vx, axis * 3.239, y > 0.02 ? 8 : 17, dt);
      x = clamp(x + vx * dt, -1.884, 1.884);
      yaw = damp(yaw, (abs(vx) > 0.19 ? Math.sign(vx) : Math.sign(tx - x)) * 1.73, 10, dt);
      waiting -= dt;
      jump -= dt;
      if (jump > 0 && waiting <= 0 && y <= 0) {
        vy = 4.941;
        jump = 0;
        sfx.jump();
      }
      if (y > 0 || vy > 0) {
        y += vy * dt - 8.715 * dt * dt;
        vy -= 17.43 * dt;
        if (y <= 0) {
          y = vy = 0;
          waiting = 0.161;
          sfx.land();
        }
      }
      if (
        !won &&
        y > 0.205 &&
        abs(x + 0.16 * sin(yaw) - tx) < (expert ? 0.236 : count < 1 ? 0.389 : 0.356 - 0.072 * breeze) &&
        y + 0.41 > ty - 0.154
      ) {
        count++;
        won = true;
        age = flight + hover - 0.494;
        dest = tx;
        land = 0;
        sfx.page();
        flash = 0.486;
      }
      draw(dt);
      const msg = flash > 0 ? 'Caught!' : '';
      api.score(
        count + ' / ' + goal,
        'Catches',
        msg,
        !expert && !count ? 'Ready' : Math.ceil(max(0, left)) + 's',
        left / timer,
      );
      if (count >= goal || left <= 0) api.finish(count, count >= goal);
    }
    return {
      ...a,
      begin,
      tick,
      press(c) {
        if (jumping(c)) jump = 0.155;
      },
      tap(e) {
        aim = screenX(a, e.clientX, 0, 0.143);
        if (abs(aim - x) < 0.64) jump = 0.162;
      },
      get status() {
        return { x, y, tx, ty, ready: !won && waiting <= 0, count, goal };
      },
      preview(dt, api) {
        api.score('0 / ' + goal, 'Catches', '', expert ? timer + 's' : 'Ready', 1);
        t += dt;
        tx = 0;
        ty = 1.4 + 0.096 * cos(t * 2.312);
        dx = 0.7 * cos(t);
        y = vy = vx = x = 0;
        yaw = 1.57;
        draw(dt);
      },
    };
  },
};
