// Shared deterministic walkthroughs. Use the same interactions on the live
// campus and in the faster save/reload fixture. Each slash is a response
// number, ! is an animal call, :r and :c set form. No case flag is forced.
export const path = [
  ['press', 1, 'post/1 dial slip dial/1 dial/1 dial/2 skirting:r dial/2 dial/1'],
  ['cup', 1, 'pica:c blue/2 blue pica crib:r/1 red pica pica/1'],
  ['draft', 1, 'vane:c fan/1 vane/1 vent/1 fan/2 vane'],
  ['answer', 1, 'post pillow guitar! post/1 post/3 pillow/1'],
  [
    'weight',
    1,
    'glass sunDesk/2 sunDesk/1 sunDesk/1 sunMat:r/3 sunMat/11 sunMat/21 sunMat/21 sunMat/13 sunMat/22 glass/1',
  ],
  [
    'chairs',
    1,
    'screen:c seatA/2 seatB:r/2 seatA:c/1 seatE/1 seatB/1 seatC/1 seatC/1 seatD/1 seatE/1 seatF/1 screen/1',
  ],
  [
    'carbon',
    1,
    'lamp booksWest booksEast/2 booksEast lamp:r/1 booksWest/2 booksWest/1 booksWest/1 booksWest/1 booksEast/3 booksEast/2 booksEast/1 booksEast/1 booksEast/1 lamp lamp',
  ],
  ['count', 2, 'lobbyBoard:c lobbyBoard/2 lobbyBoard lobbyWest! lobbyEast! lobbyWest/2 lobbyBoard/1 lobbyBoard/2'],
  ['courier', 1, 'stage banner banner/2 parkSail! parkLight:r! parkLight/1 parkLight/3 highPost'],
  ['exchange', 1, 'lobby:c blueRoom teapot breakfast/112 breakfast/123 breakfast/131 breakfast/2 breakfast'],
  ['echo', 1, 'drive drive! drive/1 hedge fence drive/1 drive! hedge/2 hedge/2 fence/2 drive/3 drive/1'],
  ['compact', 1, 'hearth hearth/12 hearth/23 hearth/32 case/1 carpet/1 case/1 chairLeg/1 hearth/2'],
  ['spill', 1, 'gutter orangeTree/2 westPipe/2 sillBayes/1 sillBayes sillBayes:r/1 gutter/1 gutter/2 gutter'],
  ['hoist', 1, 'weights:c clock/1 mat/3 weights/2 weights/2 weights:r/1 weights/1'],
  ['string', 1, 'guitar:c guitar! guitar/1 guitar/2 stool/2 postWire/2 guitar! guitar:r! guitar'],
  ['channel', 1, 'walkway walkway/1 walkway/2 walkway/1 gap:c! gap:r! gap! gap/1 walkway'],
  ['boat', 2, 'dock:c dock/2 dock/121 dock/11 dock/131 dock/11 dock/121 dock/131 dock/111 dock'],
  ['bell', 2, 'bell weather/2 orange/12 orange/11 eastBench/12 shade/12 shade/11 shade/2 bell/1 bell'],
  [
    'blind',
    2,
    'signalMirror signalMirror signalMirror/1 gateRed/1 gateGold/2 signalMirror signalMirror:r signalMirror',
  ],
  ['rescue', 1, 'walkway nook/1 nook nook/1 slat gap walkway/1'],
  [
    'chairsLeft',
    1,
    'whiteboard:c chair cushion red whiteboard/2 whiteboard/1 whiteboard/12 cantorDesk whiteboard/3',
  ],
  ['proof', 1, 'screen screen/1 screen/1 screen/22 bleed/2 lectern/2 screen/1 screen'],
  ['promise', 1, 'rose rose/1 boxB/1 boxC/1 boxD/1 boxD/1 boxC/1 boxB/1 boxB/1'],
  ['home', 3, 'post post/12 dial/2 guitar/2 post/2 look postWire:r post/3'],
];

export function parse(step) {
  const [, where, form, call, digits] = /^([A-Za-z]+)(?::([cr]))?(!)?(?:\/(\d+))?$/.exec(step);
  return {
    where,
    form: form && (form === 'r' ? 'rat' : 'cat'),
    call: !!call,
    choices: digits ? [...digits].map(Number) : [],
  };
}
export const alternate = [
  ['press', 2, 'post/1 dial slip dial/1 dial/2 dial/3 dial/2'],
  ['cup', 2, 'pica blue/2 blue pica crib/1 white pica crib/1 pica/2'],
  ['draft', 2, 'vane fan/2 bleed:r vent/1 fan/2 bleed'],
  ['answer', 2, 'post guitar:r! pillow post/1 pillow/2'],
  [
    'weight',
    2,
    'glass:c glass/2 sunDesk/2 sunDesk/1 sunDesk/1 sunMat/11 sunMat/21 sunMat/21 sunMat/13 sunMat/22 glass/2',
  ],
  [
    'chairs',
    2,
    'screen seatB/21 screen/1 seatA/1 seatB/1 seatB/1 seatF/1 seatC/1 seatD/1 seatD/1 seatE/1 screen/1',
  ],
  [
    'carbon',
    2,
    'lamp booksWest booksEast/2 booksEast lamp/11 booksWest/2 booksWest/1 booksWest/1 booksWest/1 booksEast/3 booksEast/2 booksEast/1 booksEast/1 booksEast/1 lamp lamp',
  ],
  ['count', 1, 'lobbyBoard lobbyBoard/2 lobbyBoard lobbyBoard/3 lobbyWest/2 lobbyBoard/1 lobbyBoard/1'],
  ['courier', 3, 'stage banner banner/2 banner/1 parkSail! parkLight:r! parkLight/3 highPost'],
  ['exchange', 2, 'teapot:c lobby blueRoom breakfast/3 breakfast/113 breakfast/121 breakfast/2 breakfast'],
  ['echo', 2, 'drive drive! drive/1 hedge fence drive/1 drive! hedge/2 hedge/2 fence/2 drive/3 drive/2'],
  ['compact', 2, 'hearth hearth/12 hearth/23 hearth/32 case/1 carpet/2 case/1 chairLeg/1 hearth/1'],
  ['spill', 2, 'gutter orangeTree/2 westPipe/2 sillBayes/1 sillBayes sillBayes/2 gutter/1 gutter/2 gutter'],
  ['hoist', 2, 'weights clock/1 mat/3 weights/2 weights/2 weights:r/1 weights/2'],
  ['string', 1, 'guitar:c guitar! guitar/1 stool/2 postWire/2 guitar! guitar:r! guitar'],
  ['channel', 2, 'walkway walkway/1 walkway/2 walkway/1 slat:r gap:r! gap:c! gap! gap/1 walkway'],
  ['boat', 1, 'dock dock/2 dock/111 dock/2 dock/121 dock/11 dock/122 dock/11 dock/112 dock/12 dock/111 dock'],
  ['bell', 1, 'bell bell/1 weather/2 orange/12 orange/11 eastBench/12 eastBench/11 shade/12 shade/2 bell/1 bell'],
  [
    'blind',
    1,
    'signalMirror signalMirror signalMirror/1 gateRed/2 gateBlue/1 signalMirror signalMirror:r signalMirror',
  ],
  ['rescue', 2, 'walkway nook/2 nook nook/1 slat! slat gap walkway/2'],
  ['chairsLeft', 2, 'whiteboard:c whiteboard/2 whiteboard/1 whiteboard/12 whiteboard/2'],
  ['proof', 2, 'screen screen/1 screen/22 screen/3 screen/1 screen'],
  ['promise', 2, 'rose rose/1 boxD/1 boxC/1 boxB/1 boxB/1 boxC/1 boxD/1 boxD/2'],
  ['home', 2, 'post post/11 dial/1 guitar/3 post/2 post/12 post/2 postWire:r look:c post/2'],
];
