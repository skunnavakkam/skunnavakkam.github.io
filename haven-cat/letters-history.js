// A record of what this player discovered. Nothing about an unresolved
// letter, an alternative ending or another file is put in the history.
const entries = {
  press: [
    'A day without a Sunday',
    'An empty stroke advanced the wheel. Mallow’s Friday letter was prepared before she went missing.',
    'I left the second leaf sealed.',
    'I separated the sheets and found Clove’s signature.',
  ],
  cup: [
    'An accident in advance',
    'Mallow had written an apology for every cup.',
    'Pica realized that whatever she broke, she was forgiven.',
    'I let Pica keep her explanation for a while.',
  ],
  draft: [
    'The west draught',
    'The duct contained a whole season of prepared mail.',
    'A bypass brought the letter down in the aisle.',
    'A handkerchief caught the letter against the grille.',
  ],
  answer: [
    'An answer in wet ink',
    'A letter with two different sounds on it got an answer no prepared card could give.',
    'I kept Clove’s name out of the minutes.',
    'Clove signed her own account.',
  ],
  weight: [
    'What the linen weighed',
    'Two sealed purses held seven discs. Wet, they had weighed exactly the same.',
    'I shared only the combined weight.',
    'Flint recognized the stitching on one purse.',
  ],
  chairs: [
    'Six chairs for seven guests',
    'The Leaf twins took one place between them.',
    'Moon’s trolley can reach the front.',
    'Moon’s trolley can leave first.',
  ],
  carbon: [
    'Seven shadows',
    'Two laundry cloths had copied the same seven impressions.',
    'The address tape stayed on.',
    'The address tape would not stick down again.',
  ],
  count: [
    'An eighth paw',
    'All seven guests answered at once. A sender left another print.',
    'Clove’s thumb had been missing from the count.',
    'The last animal on duty had no place to go.',
  ],
  courier: [
    'A private parcel',
    'The real letter for Pica said her aunt needed time.',
    'The packet got through both inspections.',
    'A practice address in mustard saved us.',
    'Clove took a shift at the relief desk.',
  ],
  exchange: [
    'A voluntary bargain',
    'Flint was paying for the west line out of his own allowance.',
    'Three people signed the same sheet. Pica took the watch.',
    'A paid substitute took the watch.',
  ],
  echo: [
    'Two witnesses',
    'Both witnesses heard the same clipped sentence. Mallow had asked us to keep west open.',
    'I kept the wax impression.',
    'A tuft of gray fur told me very little.',
  ],
  compact: [
    'A promise in two halves',
    'The west line could stay open until the water reached the brass mark.',
    'Flint told me how Mallow once came back for him.',
    'I had the old account put in the minutes.',
    'The relief fund guaranteed our agreement.',
  ],
  spill: [
    'Water from below',
    'The old rain alarm was being starved by a gate on the roof.',
    'The garden overflow fed the roof tray.',
    'Two hired paws emptied the overflow.',
  ],
  hoist: [
    'A passenger’s weight',
    'Both the empty and loaded chair balanced without changing the rig.',
    'I gave the passenger the brake.',
    'The porter kept both ends of the brake.',
  ],
  string: [
    'A thread of sound',
    'Felt silenced the wind and footsteps without losing either voice. A pencil answered from inside the wall.',
  ],
  channel: [
    'The reply that played a game',
    'A reply followed Pica’s childhood rule. It was Mallow. Her foot was hurt.',
    'Every possible echo had a different answer.',
    'I braced the loose wheel before sending.',
  ],
  boat: [
    'The parcel ferry',
    'All five pieces could cross in seven pulls of the line.',
    'The wick went over with time to dry.',
    'Flint kept the wick dry until the last pull.',
  ],
  bell: [
    'A reason to listen',
    'In fine weather a single paw can now summon the whole watch. Only wind and rain together will do the same.',
  ],
  blind: [
    'Standing room',
    'We protected the route while leaving both emergency signals visible from either height.',
  ],
  rescue: [
    'One good foot',
    'Mallow came through the narrow part of the fence. An unnamed porter had helped her onto the ledge.',
    'I stayed with her family while she read the letter.',
    'I gave them a little time alone.',
  ],
  chairsLeft: [
    'The casting vote',
    'The order of the motions could change the outcome even if nobody changed their mind.',
    'We restored the blanket ticket for the job of last porter.',
    'Bell passed for tonight only.',
  ],
  proof: [
    'A seat for one',
    'The desks can work through supper and the same guest can no longer collect two tickets.',
    'Two clerks in common are enough to survive one careless stamp.',
    'The linking clock keeps every clerk to a single stamp.',
  ],
  promise: [
    'A night among the roses',
    'Six deliveries guaranteed a meeting without asking where the little porter slept.',
    'I left the line empty. He told me his name was Comma.',
    'Comma and I signed together.',
  ],
  home: [
    'The first collection',
    'Any animal on the last shift now has a place waiting inside.',
    'I promised to wait.',
    'I asked to be woken up when the porter came in.',
    'I paid six stamps for the relief shift.',
  ],
};
export function history(book) {
  return Object.entries(book)
    .filter(([, v]) => v.end)
    .reverse()
    .sort((a, b) => b[1].time - a[1].time)
    .map(([id, v]) => {
      const [title, story, ...outcomes] = entries[id];
      return { title, lines: [story, outcomes[v.end - 1]].filter(Boolean) };
    });
}
