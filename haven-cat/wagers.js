import { markets, stakes, placeBet, price, returns, net, settleBet } from './mana.js';
import { story, flags, save } from './story.js';
import { raceTime } from './leaves.js';
import { ask, say, toast } from './hud.js';

const total = () => story.wallet.cash + ' mana';
export const canBet = () => story.wallet.cash >= stakes[0];

export function stake(who, market, side, back, commit) {
  const pick = markets[market][side];
  const amounts = stakes.filter((n) => n <= story.wallet.cash);
  const choices = amounts.map((n) => ['stake' + n, 'Bet ' + n + ' mana', n * pick.multiple + ' back if right']);
  choices.push(['back', back ? 'Change my mind.' : 'Pass.']);
  const message =
    market === 'encore'
      ? 'Score ' + pick.name + ' on the next full song. Returns include your stake.'
      : pick.name + '  ·  Returns include your stake.';
  ask(who + '  ·  ' + total(), message, choices, (answer) => {
    if (answer === 'back') return back?.();
    const bet = placeBet(story.wallet, market, side, Number(answer.slice(5)));
    if (!bet) return;
    commit(bet);
  });
}

export function offerEncore(sync) {
  const bet = story.wallet.bets.find((b) => b.market === 'encore' && !b.result);
  if (bet) return say([['The Pianist', receipt(bet) + '. I’ll count the next song you finish.']]);
  if (!canBet()) return;
  stake('The Pianist', 'encore', 'piano', null, (bet) => {
    save();
    sync();
    toast('A bet with the pianist', receipt(bet), 3.42);
  });
}
export function receipt(bet) {
  return bet.stake + ' mana on ' + price(bet).name.toLowerCase() + ' · ' + returns(bet) + ' back if right';
}
export function resultText(bet) {
  return net(bet) > 0 ? returns(bet) + ' mana back · +' + net(bet) + ' profit' : 'Lost ' + bet.stake + ' mana';
}
export function boardQuestion(back, record, skip) {
  const choices = [
    ['betRat', 'A rat chewed the cable.', markets.blackout.rat.odds],
    ['betLoad', 'Too much was running at once.', markets.blackout.load.odds],
    ['betOpen', 'Pass for now.'],
  ];
  if (!canBet()) return skip();
  ask('Aumann Hall  ·  ' + total(), 'The crowd’s odds. What do you think?', choices, (id) => {
    if (id === 'betOpen') return skip();
    stake('Aumann Hall', 'blackout', id === 'betRat' ? 'rat' : 'load', back, (bet) => {
      record(id);
      toast('Paw print accepted', receipt(bet), 3.72);
    });
  });
}

// Life goes on while the leaves drift. Walking away only ends the close-up.
// A wager belongs to its save file, never to the active camera or timer.
export function koiBets(W, P, complete) {
  let elapsed = Infinity,
    watching = false,
    winner,
    receiptDue;
  const start = P.pos.clone();
  function look(value) {
    watching = value;
    document.body.classList.toggle('pondView', value);
  }
  function result(bet) {
    const name = markets.leaves[bet?.result || winner].name;
    toast(name + ' wins', bet ? resultText(bet) : 'First to the rim.', 3.46);
  }
  function reset() {
    look(false);
    elapsed = Infinity;
    winner = null;
    W.leaves.update(-1);
    // An interrupted race has already drawn its result. Settle it once
    // on returning to this file, even if we wake up far from the pond.
    receiptDue = settleBet(story.wallet, 'leaves');
    if (receiptDue) save();
  }
  function race(bet) {
    if (bet) save();
    winner = bet?.draw || (Math.random() < 0.5 ? 'maple' : 'ginkgo');
    W.leaves.start(P.pos, winner);
    elapsed = 0;
    start.copy(P.pos);
    look(true);
  }
  function offer() {
    const free = ['watch', 'I’ll just watch.'];
    const choices = canBet()
      ? [
          ['maple', 'Red maple', '2× back'],
          ['ginkgo', 'Gold ginkgo', '2× back'],
        ]
      : [];
    ask(
      'The Koi  ·  ' + total(),
      canBet() ? 'Which leaf will reach the rim first? Even odds.' : 'No stake needed. Want to watch the leaves?',
      [...choices, free, ['leave', 'Maybe later.']],
      (id) => {
        if (id === 'leave') return;
        if (id === 'watch') return race();
        stake('The Koi', 'leaves', id, offer, race);
      },
    );
  }
  function talk() {
    if (elapsed < raceTime) return;
    if (P.inWater || P.wet > 0)
      return say([
        [
          'The Koi',
          flags.koi
            ? 'A wet tail is an unfair advantage.'
            : 'Would you mind? I was just getting the water how I like it.',
        ],
      ]);
    W.callKoi();
    if (flags.koi) return offer();
    say(
      [
        [
          'The Koi',
          'I used to bet on raindrops. Terrible sport in Berkeley. Now I drop two leaves in the current and watch them race.',
        ],
      ],
      () => {
        complete('koi', false);
        offer();
      },
    );
  }
  function update(dt) {
    if (receiptDue) {
      result(receiptDue);
      receiptDue = null;
    }
    if (elapsed >= 8) return;
    if (watching && (P.pos.distanceToSquared(start) > 0.003 || P.busy || P.resting)) look(false);
    const before = elapsed;
    elapsed += dt;
    W.leaves.update(elapsed);
    if (before < raceTime && elapsed >= raceTime) {
      const settled = settleBet(story.wallet, 'leaves');
      if (settled) save();
      result(settled);
    }
    if (elapsed > raceTime + 1.3 && watching) look(false);
  }
  return {
    talk,
    reset,
    update,
    get busy() {
      return elapsed < raceTime || watching;
    },
    get watching() {
      return watching;
    },
  };
}
