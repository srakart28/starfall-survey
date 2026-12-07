// Starfall Survey — tuning, palette and the surveyed worlds.
// One job: every number and name the rest of the game shares.

export const WORLD = { width: 3600, height: 2600 };

export const SHIP = {
  radius: 14,
  thrust: 300,
  maxSpeed: 430,
  drag: 0.25,
  turnThrust: 300,
  fuelMax: 100,
  fuelBurn: 2.4,
  scanCost: 2,
};

export const VIEW = { width: 1280, height: 720 };

export const COLORS = {
  space: '#04081a',
  spaceEdge: '#0a1230',
  hudPanel: 'rgba(7, 17, 38, 0.82)',
  hudBorder: '#2fa8d8',
  hudText: '#dceaff',
  hudDim: '#8fb4d8',
  hudAccent: '#ffd166',
  fuelGood: '#4ade80',
  fuelLow: '#f87171',
  scanRing: '#7ee7ff',
  navLine: '#ffd166',
};

// The six worlds worth reaching. Each one is a survey target with its own
// look, flavour and finding; surveying all six completes the expedition.
export const PLANETS = [
  {
    id: 'embera', name: 'Embera', x: 2900, y: 520, radius: 96,
    base: '#c2410c', land: '#7c2d12', glow: '#fb923c',
    blurb: 'a lava world, rivers of molten rock under black basalt',
    finding: 'Embera: magma vents venting helium-3 — a fuel motherlode.',
  },
  {
    id: 'glaciem', name: 'Glaciem', x: 640, y: 420, radius: 82,
    base: '#bae6fd', land: '#e0f2fe', glow: '#7dd3fc',
    blurb: 'an ice world, frozen seas cracked into blue canyons',
    finding: 'Glaciem: subglacial ocean, microbial mats in the meltwater.',
  },
  {
    id: 'verdantia', name: 'Verdantia', x: 3150, y: 1980, radius: 104,
    base: '#15803d', land: '#166534', glow: '#4ade80',
    blurb: 'a jungle world, green continents under swirling cloud',
    finding: 'Verdantia: chlorophyll analogues unknown to the catalogue.',
  },
  {
    id: 'ferrum', name: 'Ferrum', x: 1450, y: 2150, radius: 78,
    base: '#78716c', land: '#44403c', glow: '#d6d3d1',
    blurb: 'a metal world, rust deserts and exposed iron ranges',
    finding: 'Ferrum: surface iron pure enough to smelt in orbit.',
  },
  {
    id: 'aurelia', name: 'Aurelia', x: 1850, y: 900, radius: 88,
    base: '#ca8a04', land: '#a16207', glow: '#facc15',
    blurb: 'a golden desert world, dunes that sing in the wind',
    finding: 'Aurelia: dune fields hide a buried riverbed — old water.',
  },
  {
    id: 'umbra', name: 'Umbra', x: 2600, y: 1450, radius: 70,
    base: '#312e81', land: '#1e1b4b', glow: '#a78bfa',
    blurb: 'a twilight world, one face locked to its dim sun',
    finding: 'Umbra: twilight band holds ruins — not natural, not ours.',
  },
];

export const STATION = {
  name: 'Meridian Station', x: 620, y: 1300, radius: 46,
  blurb: 'home base: refuel here, sell ore for credits',
};

export const ANOMALIES = [
  { id: 'anomaly-a', name: 'Signal Echo', x: 1150, y: 700, radius: 26 },
  { id: 'anomaly-b', name: 'Void Bloom', x: 2350, y: 2050, radius: 26 },
  { id: 'anomaly-c', name: 'Ghost Flare', x: 3050, y: 1150, radius: 26 },
];

export const ORE_VALUE = 6;
export const DATA_PER_PLANET = 12;
export const DATA_PER_ANOMALY = 8;
export const ORE_PRICE = 4;
export const SCAN_RANGE = 320;
export const INTERACT_RANGE = 70;
export const SURVEY_TARGET = 6;
export const START_FUEL = 100;
