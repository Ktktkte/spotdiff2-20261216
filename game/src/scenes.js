// scenes.js — the three glasshouse rooms and every registered difference.
//
// Panel space is 600 x 512. Each difference carries the centre a player must
// click (either panel), a forgiving radius, and a human label shown in the
// room-complete breakdown. The painter (paint-glasshouse.js) reads the same
// ids: on the right-hand panel, an element whose id is listed here is drawn
// in its "alt" form, so the data and the art can never drift apart.

export const PANEL_W = 600;
export const PANEL_H = 512;

export const LEVELS = [
  {
    id: 'fern',
    name: 'Fern Hall',
    sub: 'Morning gold',
    seed: 1103,
    palette: {
      sky: ['#7ec8e3', '#bfe6d8', '#f7e3ac'],
      sun: '#fff3b0', sunX: 452, sunY: 86, sunR: 34,
      hill: '#5d9c72', hillFar: '#8fc49a',
      iron: '#2e4a3e', ironLight: '#47755f',
      floor: ['#d9c49a', '#c3a97c'], tile: '#a98f63',
      leaf: ['#2f7d4f', '#3f9e63', '#57b877', '#1f5c3a'],
      leafDark: '#173f2a',
      accent: '#e8873a', glow: 'rgba(255,196,86,',
      water: '#7fd4d8', stone: '#b9ac96', stoneDark: '#8d7f68',
      wood: '#8a5a34', woodDark: '#65401f',
      sign: 'FERNS', signAlt: 'FERNS →',
      night: false,
    },
    diffs: [
      { id: 'lanternHue',   x: 300, y: 92,  r: 34, label: 'Centre lantern burns teal, not amber' },
      { id: 'butterflyHue', x: 196, y: 178, r: 32, label: 'Butterfly wings turn violet' },
      { id: 'clockTime',    x: 300, y: 196, r: 36, label: 'Wall clock tells a different time' },
      { id: 'birdGone',     x: 468, y: 196, r: 34, label: 'The little bird has flown away' },
      { id: 'signText',     x: 82,  y: 252, r: 40, label: 'Wooden sign gains an arrow' },
      { id: 'telescopeTilt',x: 148, y: 352, r: 42, label: 'Brass telescope aims lower' },
      { id: 'catTail',      x: 470, y: 428, r: 42, label: "Sleeping cat's tail curls the other way" },
      { id: 'lilyFlower',   x: 206, y: 474, r: 36, label: 'Pink lily flower has closed' },
    ],
  },
  {
    id: 'orchid',
    name: 'Orchid Dome',
    sub: 'Violet dusk',
    seed: 2207,
    palette: {
      sky: ['#3b2a6e', '#8a4a8f', '#f08a4b'],
      sun: '#ffb347', sunX: 300, sunY: 238, sunR: 46,
      hill: '#4a3566', hillFar: '#6b4a7d',
      iron: '#241a38', ironLight: '#453063',
      floor: ['#a9836b', '#8a6852'], tile: '#6f5240',
      leaf: ['#27634a', '#35795a', '#4c9a6e', '#1b4a36'],
      leafDark: '#10291f',
      accent: '#ff7eb6', glow: 'rgba(255,170,80,',
      water: '#8a7fd4', stone: '#9a8aa8', stoneDark: '#6f5f80',
      wood: '#6e4526', woodDark: '#4c2e16',
      sign: 'ORCHIDS', signAlt: 'ORCHID',
      night: false,
    },
    diffs: [
      { id: 'vineFlowers',  x: 128, y: 128, r: 38, label: 'Hanging vine loses its pink blooms' },
      { id: 'lanternHue',   x: 300, y: 92,  r: 34, label: 'Centre lantern burns teal, not amber' },
      { id: 'orchidCount',  x: 486, y: 300, r: 44, label: 'Orchid stem carries one bloom fewer' },
      { id: 'clockTime',    x: 300, y: 196, r: 36, label: 'Wall clock tells a different time' },
      { id: 'signText',     x: 82,  y: 252, r: 40, label: 'Wooden sign loses its last letter' },
      { id: 'fountainOrb',  x: 300, y: 330, r: 36, label: 'Fountain orb glows rose instead of gold' },
      { id: 'wateringCan',  x: 378, y: 462, r: 38, label: 'Copper watering can is missing' },
      { id: 'koiHue',       x: 150, y: 486, r: 38, label: 'Koi fish turns white and gold' },
    ],
  },
  {
    id: 'cactus',
    name: 'Cactus Night Wing',
    sub: 'Moonlight & fireflies',
    seed: 3313,
    palette: {
      sky: ['#0b1030', '#1d2a5e', '#3a4a7d'],
      sun: '#f4f1d8', sunX: 468, sunY: 84, sunR: 28,
      hill: '#1c2b45', hillFar: '#2a3d5e',
      iron: '#10182e', ironLight: '#2c3d63',
      floor: ['#6b6a7d', '#54536a'], tile: '#403f54',
      leaf: ['#1f5c4a', '#2a7a5e', '#3a9a74', '#14402f'],
      leafDark: '#0a241c',
      accent: '#ffd166', glow: 'rgba(255,190,90,',
      water: '#4a7ab8', stone: '#7d7f96', stoneDark: '#565872',
      wood: '#5a3d22', woodDark: '#3d2812',
      sign: 'CACTI', signAlt: 'CACTUS',
      night: true,
    },
    diffs: [
      { id: 'moonPhase',    x: 468, y: 84,  r: 40, label: 'Moon is a crescent, not full' },
      { id: 'lanternHue',   x: 105, y: 112, r: 36, label: 'Left lantern burns teal, not amber' },
      { id: 'butterflyHue', x: 196, y: 178, r: 32, label: 'Night moth wings turn violet' },
      { id: 'clockTime',    x: 300, y: 196, r: 36, label: 'Wall clock tells a different time' },
      { id: 'signText',     x: 82,  y: 252, r: 40, label: 'Wooden sign reads differently' },
      { id: 'cactusFlower', x: 520, y: 330, r: 42, label: 'Tall cactus blooms with a red flower' },
      { id: 'bookHue',      x: 528, y: 424, r: 38, label: 'Top book on the stool turns red' },
      { id: 'catTail',      x: 470, y: 428, r: 42, label: "Sleeping cat's tail curls the other way" },
      { id: 'lilyFlower',   x: 206, y: 474, r: 36, label: 'Pink lily flower has closed' },
    ],
  },
];

export const MODES = [
  { id: 'relaxed',   name: 'Relaxed',   blurb: 'No clock pressure' },
  { id: 'timed',     name: 'Timed',     blurb: '150 seconds · misses −5s' },
  { id: 'challenge', name: 'Challenge', blurb: 'Three hearts only' },
];

export function levelByIndex(i) {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, i))];
}

/** True when this room registers `id` as a difference (so the right panel alters it). */
export function hasDiff(level, id) {
  return level.diffs.some((d) => d.id === id);
}
