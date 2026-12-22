import { markets, encoreTarget } from './mana.js';
// Marker ink on the existing Aumann whiteboard and the Rat Park LED wall.
export function oddsBoard(
  g,
  w,
  h,
  morning = false,
  bet = '',
  closed = false,
  settled = false,
  encore = false,
  slip,
) {
  const bg = g.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#fbfaf2');
  bg.addColorStop(0.62, '#e9edef');
  bg.addColorStop(1, '#f3f9f7');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  const ink = '#20486d',
    red = '#ac4443',
    green = '#1c735e';
  function marker(text, x, y, size, colour = ink, angle = 0) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.font = 'italic 700 ' + size + 'px Trebuchet MS,sans-serif';
    g.fillStyle = colour;
    g.fillText(text, 0, 0, w - x - 24);
    g.restore();
  }
  function line(x, y, x2, y2, c = ink) {
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo((x + x2) / 2, (y + y2) / 2 - 4, x2, y2);
    g.strokeStyle = c;
    g.lineCap = 'round';
    g.lineWidth = 4;
    g.stroke();
  }
  marker(
    'AUMANN    /    ' +
      (morning
        ? 'MORNING QUESTION'
        : settled
          ? 'SETTLED   •   OVERLOAD'
          : closed
            ? 'BETS CLOSED'
            : 'OPEN BETS   •   MANA'),
    45,
    58,
    29,
    green,
    -0.009,
  );
  marker(morning ? 'WHO OPENS THE WINDOWS?' : 'WHY DID THE GARDEN GO DARK?', 41, 136, 54, ink, -0.01);
  line(40, 157, 972, 149);
  marker(morning ? 'The night staff' : 'Chewed cable', 74, 247, 51, red, 0.012);
  marker(morning ? 'Someone on four paws' : 'Overload', 73, 344, 51, ink, -0.02);
  if (morning) {
    line(729, 202, 721, 242, red);
    for (let i = 0; i < 4; i++) line(727 + i * 29, 299 - (i % 2) * 4, 721 + i * 28, 341, ink);
    line(699, 333, 829, 302, ink);
  } else {
    marker(markets.blackout.rat.odds, 715, 243, 58, red, 0.01);
    marker(markets.blackout.load.odds, 714, 342, 58, ink, -0.016);
  }
  line(659, 180, 661, 354, green);
  const terms = slip ? slip.stake + ' mana staked' : 'Double your mana';
  marker(
    encore
      ? 'Piano  /  ' + encoreTarget + '% or better   •   ' + terms
      : morning
        ? 'Closed at breakfast.'
        : 'Tuesday    4:03 pm    /    8:02 pm',
    59,
    447,
    41,
    green,
    0.006,
  );
  if (bet || morning) {
    g.save();
    g.translate(918, !morning && bet === 'rat' ? 224 : 321);
    g.rotate(0.27);
    g.fillStyle = green;
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.ellipse(
        i === 4 ? 0 : 14 * i - 21,
        i === 4 ? 0 : -25 + Math.abs(i - 1.5) * 6,
        i === 4 ? 18 : 6,
        i === 4 ? 14 : 9,
        0,
        0,
        Math.PI * 2,
      );
      g.fill();
    }
    g.restore();
  }
}

export function meetingScreen(g, w, h, correction = false, ready = false) {
  const bg = g.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#0a2935');
  bg.addColorStop(1, '#134c50');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  const put = (text, size, x, y, c, bold = false) => {
    g.font = (bold ? '700 ' : '') + size + 'px Trebuchet MS,sans-serif';
    g.fillStyle = c;
    g.fillText(text, x, y, w - x - 32);
  };
  put('RAT PARK    /    MORNING MEETING', 29, 49, 72, '#ffcc75', true);
  g.fillStyle = '#f8d282';
  g.fillRect(52, 95, w - 104, 2);
  if (ready) {
    put('Before we begin…', 77, 46, 227, '#fff4d6', true);
    put('One last update from the garden', 44, 49, 303, '#fff9eb');
    put('Today’s speakers    /    Quorum & friends', 32, 49, 445, '#ffd786');
    return;
  }
  put(correction ? 'We blamed the wrong family.' : 'What tripped the lights?', 70, 44, 202, '#fff4d6', true);
  put('Kettle alone', 34, 51, 282, '#fff9eb');
  put('Heater alone', 34, 51, 338, '#fff9eb');
  put('Kettle + heater', 34, 51, 394, '#fff9eb');
  for (const [i, c] of ['#a7eec9', '#a7eec9', '#ff9980'].entries()) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(548, 269 + 56 * i, 10, 0, Math.PI * 2);
    g.fill();
    put(i < 2 ? 'Lights on' : 'Blackout', 34, 576, 282 + i * 56, c, true);
  }
  put('Deck repairs cancelled. Tea at nine.', 35, 49, 474, '#ffd47d', true);
}
export function repaint(texture, draw, ...args) {
  const c = texture.image;
  draw(c.getContext('2d'), c.width, c.height, ...args);
  texture.needsUpdate = true;
}
