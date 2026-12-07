// Starfall Survey — the world: starfield, nebulae, planets, the asteroid
// belt, anomalies and home station, all built from one seed.

import { ANOMALIES, PLANETS, STATION, WORLD } from './config.js';
import { makeRandom } from './random.js';

const ASTEROID_COUNT = 46;
const STAR_COUNT = 420;
const NEBULA_COUNT = 9;

export function buildWorld(seed) {
  const rng = makeRandom(seed);
  const stars = [];
  for (let i = 0; i < STAR_COUNT; i += 1) {
    stars.push({
      x: rng.range(0, WORLD.width),
      y: rng.range(0, WORLD.height),
      size: rng.range(0.6, 2.2),
      twinkle: rng.range(0, Math.PI * 2),
      depth: rng.range(0.25, 1),
    });
  }
  const nebulae = [];
  const nebulaColors = ['#1d4ed8', '#7c3aed', '#0e7490', '#be185d', '#065f46'];
  for (let i = 0; i < NEBULA_COUNT; i += 1) {
    nebulae.push({
      x: rng.range(0, WORLD.width),
      y: rng.range(0, WORLD.height),
      radius: rng.range(260, 520),
      color: nebulaColors[i % nebulaColors.length],
      alpha: rng.range(0.05, 0.11),
    });
  }
  const planets = PLANETS.map((def) => ({
    ...def,
    surveyed: false,
    craters: Array.from({ length: 7 }, () => ({
      angle: rng.range(0, Math.PI * 2),
      dist: rng.range(0.15, 0.75),
      radius: rng.range(0.08, 0.2),
    })),
    hasRing: def.id === 'aurelia',
  }));
  const asteroids = [];
  for (let i = 0; i < ASTEROID_COUNT; i += 1) {
    const angle = rng.range(0, Math.PI * 2);
    const beltRadius = rng.range(330, 620);
    const cx = 2050 + Math.cos(angle) * beltRadius;
    const cy = 1350 + Math.sin(angle) * beltRadius * 0.8;
    asteroids.push({
      x: cx,
      y: cy,
      radius: rng.range(14, 30),
      ore: rng.int(1, 3),
      depleted: false,
      spin: rng.range(-0.4, 0.4),
      rotation: rng.range(0, Math.PI * 2),
      points: Array.from({ length: 8 }, (_, k) => {
        const a = (k / 8) * Math.PI * 2;
        return { a, r: rng.range(0.7, 1.15) };
      }),
    });
  }
  const anomalies = ANOMALIES.map((def) => ({ ...def, scanned: false }));
  return {
    seed,
    stars,
    nebulae,
    planets,
    asteroids,
    anomalies,
    station: { ...STATION },
    time: 0,
    surveyedCount() {
      return planets.filter((p) => p.surveyed).length;
    },
    nearestPlanet(x, y) {
      let best = null;
      let bestDist = Infinity;
      for (const planet of planets) {
        const d = Math.hypot(planet.x - x, planet.y - y) - planet.radius;
        if (d < bestDist) {
          bestDist = d;
          best = planet;
        }
      }
      return { planet: best, edge: bestDist };
    },
  };
}
