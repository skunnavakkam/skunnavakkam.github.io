// Prices on the Aumann board are the crowd's probabilities. Winnings
// include your stake. Every combination of price and stake pays whole mana.
export const encoreTarget = 90;
export const markets = {
  blackout: {
    rat: { name: 'Chewed cable', odds: '80%', multiple: 1.25 },
    load: { name: 'Overload', odds: '20%', multiple: 5 },
  },
  leaves: {
    maple: { name: 'Red maple', odds: '50%', multiple: 2 },
    ginkgo: { name: 'Gold ginkgo', odds: '50%', multiple: 2 },
  },
  encore: { piano: { name: encoreTarget + '% or better', multiple: 2 } },
};
export const stakes = [4, 20, 40];
export const chapterPay = 10,
  performancePay = 4;
export const offersEncore = (flags) => !!(flags.rhythm && (flags.account || flags.stage));
const validAmount = (n) => Number.isSafeInteger(n) && n >= 0;
export const freshWallet = () => ({ cash: 100, bets: [] });
export const price = (bet) => markets[bet.market][bet.side];
export const returns = (bet) => price(bet).multiple * bet.stake;
export const net = (bet) => (bet.side === bet.result ? returns(bet) - bet.stake : -bet.stake);
export const pending = (wallet, market) => wallet.bets.find((b) => b.market === market && !b.result);
const legalSide = (market, side) => typeof side === 'string' && Object.hasOwn(markets[market], side);

// Reconstruct only known fields. An edition 3 save from before mana has
// no wallet. Never turn an old pencil mark into a bet retroactively.
export function readWallet(wallet) {
  if (wallet === undefined) return freshWallet();
  const invalid = () => {
    throw Error('Invalid mana balance or bets.');
  };
  if (!validAmount(wallet?.cash) || !Array.isArray(wallet.bets) || wallet.bets.length > 5) invalid();
  let board = 0,
    races = 0,
    encores = 0;
  const bets = wallet.bets.map((b) => {
    const { market, side, stake, result, draw } = b;
    if (
      !Object.hasOwn(markets, market) ||
      typeof market !== 'string' ||
      !legalSide(market, side) ||
      !stakes.includes(stake)
    )
      invalid();
    if (market === 'encore') {
      if (++encores > 1) invalid();
      if (result === null) return { market, side, stake, result };
      if (
        !Number.isFinite(b.score) ||
        b.score < 0 ||
        b.score > 100 ||
        result !== (b.score >= encoreTarget ? 'piano' : 'short')
      )
        invalid();
      return { market, side, stake, result, score: b.score };
    }
    if (result !== null && !legalSide(market, result)) invalid();
    if (market === 'blackout') {
      if (++board > 1 || result === 'rat') invalid();
    } else {
      if (++races > 3 || (!result && (races > 1 || !legalSide(market, draw)))) invalid();
      if (!result) return { market, side, stake, result, draw };
    }
    return { market, side, stake, result };
  });
  return { cash: wallet.cash, bets };
}

export function placeBet(wallet, market, side, stake) {
  if (
    !Object.hasOwn(markets, market) ||
    !legalSide(market, side) ||
    !stakes.includes(stake) ||
    stake > wallet.cash ||
    pending(wallet, market)
  )
    return null;
  if (market === 'blackout' && wallet.bets.some((b) => b.market === market)) return null;
  const bet = { market, side, stake, result: null };
  if (market === 'encore') wallet.bets = wallet.bets.filter((b) => b.market !== market);
  if (market === 'leaves') {
    // Pick once, before the leaves move. Reloading cannot reroll a race.
    bet.draw = Math.random() < 0.5 ? 'maple' : 'ginkgo';
    const previous = wallet.bets.filter((b) => b.market === market);
    if (previous.length === 3) wallet.bets.splice(wallet.bets.indexOf(previous.at(-1)), 1);
  }
  wallet.cash -= stake;
  wallet.bets.unshift(bet);
  return bet;
}

export function settleBet(wallet, market, score) {
  const bet = pending(wallet, market);
  if (!bet) return null;
  if (market === 'encore') {
    if (!Number.isFinite(score) || score < 0 || score > 100) return null;
    bet.score = score;
    bet.result = score >= encoreTarget ? 'piano' : 'short';
  } else bet.result = market === 'blackout' ? 'load' : bet.draw;
  delete bet.draw;
  if (bet.result === bet.side) wallet.cash += returns(bet);
  return bet;
}
