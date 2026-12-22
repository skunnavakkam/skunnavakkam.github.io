// Input scripts shared by the renderer-free branch tests and real campus.
// A prefix r uses rat form. @ enters a live phrase. / accepts a reply.
export const choices = {
  solo: ['ward4'],
  circle: ['ward1', 'ward2', 'ward3', 'ward4'],
  public: ['ward1', 'ward2', 'ward3', 'ward4', 'ward0'],
};
export const clues = ['chair0', 'spring', 'chair2', 'spring', 'chair0', 'spring', 'chair0', 'chair1', 'spring'];
export const calls = [
  [2.133, 33.395],
  [0.571, 35.093],
  [0.149, 34.259],
];
export function route(ending = 'public', mistakes = false) {
  const r = [
    ['bow', 'case'],
    ['nibs', 'quiet0', 'quiet1', 'quiet2', 'roll'],
    ['tess', 'oz', 'phrase/' + (ending === 'solo' ? 'oz' : 'tess'), 'phrase@00102031'],
    ['tess', 'song'],
    ['witness', 'wax4', 'wax1', 'wax5', 'wax0', 'wax3', 'wax2', 'crank'],
    ['nibs', ...Array.from('121301230', (v, i) => (i >= 3 && i < 7 ? 'r.' : '') + 'floor' + v)],
    ['nibs', 'song'],
    ['frida', 'jar0', 'r.jar1', 'jar3', 'jar0', 'r.jar3', 'r.jar3', 'tray'],
    ['frida', 'song'],
    [
      'visit0',
      'visit1',
      'visit2',
      'visit' + (ending === 'solo' ? 0 : ending === 'circle' ? 1 : 2) + '/' + (ending === 'circle' ? 'no' : 'yes'),
      'frida',
    ],
    ['guide', 'r.plates', 'lever1', 'lever3', 'lever4', 'r.plates'],
    ['frida', 'song'],
    ['coat0', 'coat1', 'coat2', 'coat3', 'call0', 'call1', 'r.call2'],
    ['seat0', 'seat1', 'seat2', 'seat3', 'chair1', 'chair3', 'chair2', 'chair0', 'room'],
    ['frida', 'song'],
    ['stagehand', 'player0', 'player1', 'player2', 'pick1', 'pick3', 'pick0', 'gong'],
    ['personal', 'fork1', 'fork2', 'fork3', 'fork4', 'fork5', 'hinge'],
    ['fri', 'song'],
    ['guide', ...Array.from('222224440', (v) => (+v < 3 ? 'r.' : '') + 'gear' + (+v % 3)), 'brake'],
    ['nibs', 'song'],
    ['tess', ...clues],
    ['oz', ...choices[ending], 'lock/yes'],
    ['tess', 'case@01231230'],
    ['seat', 'song'],
    ['door', 'tess', 'siblings', 'quiet@00132013', 'hidden', 'builder', 'wheel@0.1.2233.2102.3.', 'again8'],
  ];
  if (mistakes) {
    r[1].unshift('roll');
    r[1].splice(2, 0, 'quiet3', 'roll', 'quiet3');
    r[2].splice(-1, 0, 'phrase@01230123');
    r[4].splice(1, 0, 'wax5', 'wax1', 'crank', 'wax5');
    r[5].splice(1, 0, 'floor3');
    r[7].splice(1, 0, 'tray');
    r[10].splice(2, 0, 'r.plates');
    r[12].splice(4, 0, 'call1');
    r[13].splice(4, 0, 'chair1', 'chair2', 'chair0', 'chair3', 'room', 'chair1');
    r[15].splice(4, 0, 'pick0', 'pick3', 'pick1', 'gong', 'pick0');
    r[16].splice(1, 0, 'r.fork3', 'hinge', 'r.fork3');
    r[18].unshift('brake');
    r[20].splice(1, 0, 'spring');
    r[21].splice(1, 0, 'lock', 'ward5', 'lock', 'ward5');
    r[22].splice(1, 0, 'case@12301230');
  }
  return r;
}
export function parse(token) {
  const rat = token.startsWith('r.');
  const [key, reply] = token.replace(/^r\./, '').split(/[@/]/);
  return { key, rat, reply };
}
