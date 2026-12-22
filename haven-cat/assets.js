// The site and the optional single-file build share the same asset list.
import { revisions } from './media-revisions.js';
const COLOR = ['terrace', 'cantor', 'groundao', 'volumeao', 'day', 'evening', 'path', 'shingle', 'sandstone', 'oak', 'plaid', 'wool'];
const TEX = [
  'rubber',
  'cane',
  'turf',
  'sail',
  'asphalt',
  'bark',
  'brick',
  'carpet',
  'cedar',
  'concrete',
  'deck',
  'grass',
  'laminate',
  'linen',
  'mulch',
  'parquet',
  'siding',
  'slate',
  'stone',
  'stucco',
  'woodtable',
];
export const MODELS = [
  'squat',
  'weights',
  'kettlebell',
  'roll',
  'mat',
  'workbench',
  'treadmill',
  'station',
  'bed',
  'swivel',
  'guitar',
  'fripouille',
  'rat',
  'lounge_chair',
  'bookcase',
  'houseplant',
  'ivy',
  'roses',
  'hazel',
  'fan',
  'leaves',
  'blossom',
  'marigold',
  'pot',
  'fern',
  'caladium',
  'aloe',
  'bistro',
  'picnic',
  'armchair',
  'settee',
  'bench',
  'table_round',
  'table',
  'desk',
  'fridge',
  'cheese',
  'koi',
  'tea',
  'kettle',
  'lounge',
  'pendant',
  'sofa3',
  'reading',
  'clock',
  'light',
  'coffee',
  'gardenbox',
  'dining',
  'vase',
  'laptop',
  'book',
  'mug',
  'chair',
  'pizza',
];

export const TEXTURES = [...COLOR.map((n) => n + '_d'), ...TEX.flatMap((n) => [n + '_d', n + '_n'])];
// Each group downloads independently. The title backdrop loads as a regular
// image so the browser can start decoding it before the game script runs.
const groups = {
  animals: ['fripouille', 'rat', 'koi'],
  garden: ['ivy', 'roses', 'hazel', 'fan', 'leaves', 'blossom', 'marigold', 'pot', 'fern', 'caladium', 'aloe'],
  gym: ['squat', 'weights', 'kettlebell', 'roll', 'mat', 'workbench', 'treadmill', 'station'],
  furniture: ['bed', 'swivel', 'guitar', 'lounge_chair', 'bookcase', 'houseplant', 'bistro', 'picnic', 'armchair', 'settee', 'bench'],
};
const grouped = new Set(Object.values(groups).flat());
groups.house = MODELS.filter((n) => !grouped.has(n));
export const modelPacks = groups;
export const texturePacks = {
  lighting: ['groundao_d', 'volumeao_d'],
  rooms: COLOR.filter((n) => !['terrace', 'groundao', 'volumeao'].includes(n)).map((n) => n + '_d'),
  surfaces: TEX.map((n) => n + '_d'),
  normals: TEX.map((n) => n + '_n'),
};
export const MUSIC = [
  'porch',
  'taillights',
  'pocket',
  'nightbus',
  'downhill',
  'undertow',
  'orange',
  'rooftop',
  'vesper',
  'powercut',
  'flyover',
  'lastcar',
  'chorus-answer',
  'chorus-boots',
  'chorus-coals',
  'chorus-floor',
  'chorus-glass',
  'chorus-june',
  'chorus-keys',
  'chorus-local',
  'chorus-seven',
  'chorus-string',
  'chorus-swallow',
  'chorus-wheel',
];
export const VOICES = ['meow', 'purr'];
export const AMBIENCE = ['garden', 'crickets', 'fountain', 'embers'];

// The offline build registers Blob URLs before importing the game.
export const embedded = new Map();
export const asset = (path) =>
  embedded.get(path) ?? 'assets/' + path + (revisions[path] ? '?v=' + revisions[path] : '');
