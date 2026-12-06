// Every tuning number, colour and layout anchor for Mira and the Last Lantern.
// The scene is one fixed 1280x720 logical stage; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The ground line Mira walks on, and where the sea meets the sky. */
export const GROUND_Y = 648;
export const HORIZON_Y = 396;

/** The dialogue and inventory bar along the bottom of the stage. */
export const BAR = { y: 652, h: 68 };
export const SLOT = 46;

/** Mira's walk speed in stage pixels per second, and the bob of her walk cycle. */
export const WALK = { speed: 190, bob: 3.5, stride: 0.32 };

/** Where the beam of a lit lamp points, and how fast it sweeps. */
export const BEAM = { length: 560, sweep: 0.45 };

export const PALETTE = {
  backdrop: '#0d1120',
  skyTop: '#141b38',
  skyMid: '#3a2d55',
  skyLow: '#c96f3f',
  horizonGlow: '#e8a34c',
  moon: '#f4e3b2',
  moonShade: '#d9c48d',
  star: '#f2ead0',
  seaDeep: '#12283a',
  seaShallow: '#1d4a5e',
  seaGlint: '#e8a34c',
  island: '#1c241f',
  islandTop: '#2c3d2c',
  grass: '#4a6b3a',
  rock: '#3a3f4a',
  path: '#6b6257',
  towerWhite: '#e8ddc9',
  towerCoral: '#c65b4a',
  towerDark: '#2a2f3a',
  lampGlass: '#20242e',
  lampGlow: '#ffcf6e',
  cottageWall: '#8a7a68',
  cottageStone: '#6e6156',
  cottageRoof: '#7a4a3a',
  windowGlow: '#ffbf5e',
  door: '#5a3d2e',
  chestWood: '#7a5230',
  chestBand: '#c9a227',
  brass: '#d8a93c',
  brassDark: '#8a6a20',
  catOrange: '#d07a2e',
  catDark: '#8a4d1c',
  coat: '#e8c33c',
  coatDark: '#b89a26',
  scarf: '#c0392b',
  skin: '#e8b98d',
  hair: '#4a2f1d',
  panel: '#10141f',
  panelEdge: '#3a4157',
  text: '#f2ead0',
  muted: '#b9b3a4',
  accent: '#ffcf6e',
  danger: '#e5534b',
};

/** The face and body font; the game ships no font files, so it uses the system stack. */
export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best-ending record is kept between visits (this browser only). */
export const BEST_KEY = 'mira-last-lantern.best-seconds';

/**
 * The hotspots of the scene. Each one has the rectangle the pointer tests, the
 * place Mira stands to use it, and the label the cursor shows on hover. The
 * first four are the ones the screenshots must show as usable.
 */
export const HOTSPOTS = [
  {
    id: 'lantern',
    label: 'The dark lantern',
    rect: { x: 1008, y: 96, w: 128, h: 92 },
    stand: { x: 985, y: GROUND_Y },
  },
  {
    id: 'chest',
    label: 'The old sea-chest',
    rect: { x: 430, y: 572, w: 96, h: 76 },
    stand: { x: 478, y: GROUND_Y },
  },
  {
    id: 'telescope',
    label: 'The brass telescope',
    rect: { x: 612, y: 452, w: 118, h: 116 },
    stand: { x: 671, y: GROUND_Y },
  },
  {
    id: 'cat',
    label: 'Oyen the cat',
    rect: { x: 316, y: 588, w: 84, h: 60 },
    stand: { x: 358, y: GROUND_Y },
  },
  {
    id: 'door',
    label: 'The cottage door',
    rect: { x: 236, y: 500, w: 62, h: 148 },
    stand: { x: 267, y: GROUND_Y },
  },
  {
    id: 'boats',
    label: 'The waiting boats',
    rect: { x: 420, y: 400, w: 420, h: 70 },
    stand: { x: 630, y: GROUND_Y },
  },
];

/** The two objects Mira carries from the start, and the one the chest hides. */
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', short: 'Key' },
  fireflies: { id: 'fireflies', name: 'Jar of Fireflies', short: 'Fireflies' },
  wick: { id: 'wick', name: 'Spare Wick', short: 'Wick' },
  jar: { id: 'jar', name: 'Empty Jar', short: 'Jar' },
};

/** The cottage, tower and telescope, drawn from these anchors. */
export const SCENERY = {
  cottage: { x: 118, y: 428, w: 252, h: 220 },
  tower: { x: 1012, y: 118, w: 118, h: 530 },
  telescope: { x: 671, y: 560 },
  cat: { x: 358, y: 640 },
  boats: [
    { x: 470, y: 428, sail: 26 },
    { x: 620, y: 442, sail: 20 },
    { x: 760, y: 424, sail: 30 },
  ],
};
