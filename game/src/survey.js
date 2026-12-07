// Starfall Survey — the expedition rules: surveying planets, mining ore,
// scanning anomalies, docking at home station, and the discovery log that
// records everything the crew finds.

import {
  DATA_PER_ANOMALY,
  DATA_PER_PLANET,
  INTERACT_RANGE,
  ORE_PRICE,
  ORE_VALUE,
  SCAN_RANGE,
  SHIP,
  SURVEY_TARGET,
} from './config.js';
import { fireScan } from './ship.js';

export function createExpedition(world) {
  return {
    ore: 0,
    data: 0,
    credits: 0,
    log: [],
    message: '',
    messageLife: 0,
    complete: false,
    stranded: false,
  };
}

export function logDiscovery(expedition, world, text) {
  const minutes = Math.floor(world.time / 60);
  const seconds = Math.floor(world.time % 60).toString().padStart(2, '0');
  expedition.log.unshift({ at: `${minutes}:${seconds}`, text });
  if (expedition.log.length > 40) expedition.log.length = 40;
}

export function flashMessage(expedition, text) {
  expedition.message = text;
  expedition.messageLife = 3;
}

function nearestAsteroid(world, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const rock of world.asteroids) {
    if (rock.depleted) continue;
    const d = Math.hypot(rock.x - x, rock.y - y) - rock.radius;
    if (d < bestDist) {
      bestDist = d;
      best = rock;
    }
  }
  return { rock: best, edge: bestDist };
}

function nearestAnomaly(world, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const anomaly of world.anomalies) {
    if (anomaly.scanned) continue;
    const d = Math.hypot(anomaly.x - x, anomaly.y - y);
    if (d < bestDist) {
      bestDist = d;
      best = anomaly;
    }
  }
  return { anomaly: best, dist: bestDist };
}

// What the E key does where the ship is right now, or null when nothing
// is in reach. The prompt line on screen comes from here.
export function interactTarget(world, ship) {
  const { planet, edge } = world.nearestPlanet(ship.x, ship.y);
  if (planet && edge < INTERACT_RANGE) {
    return planet.surveyed
      ? { kind: 'surveyed', label: `${planet.name} already surveyed` }
      : { kind: 'planet', label: `Survey ${planet.name}  [E]`, planet };
  }
  const stationDist = Math.hypot(world.station.x - ship.x, world.station.y - ship.y);
  if (stationDist < world.station.radius + INTERACT_RANGE) {
    return { kind: 'station', label: 'Dock at Meridian Station  [E]' };
  }
  const { rock, edge: rockEdge } = nearestAsteroid(world, ship.x, ship.y);
  if (rock && rockEdge < INTERACT_RANGE) {
    return { kind: 'asteroid', label: `Mine asteroid (+${rock.ore * ORE_VALUE} ore)  [E]`, rock };
  }
  return null;
}

export function doInteract(world, ship, expedition) {
  const target = interactTarget(world, ship);
  if (!target) return;
  if (target.kind === 'planet') {
    target.planet.surveyed = true;
    expedition.data += DATA_PER_PLANET;
    logDiscovery(expedition, world, `${target.planet.name} surveyed — ${target.planet.finding}`);
    flashMessage(expedition, `${target.planet.name} surveyed! +${DATA_PER_PLANET} data`);
  } else if (target.kind === 'asteroid') {
    target.rock.depleted = true;
    const gained = target.rock.ore * ORE_VALUE;
    expedition.ore += gained;
    logDiscovery(expedition, world, `Mined asteroid belt rock — +${gained} ore in the hold.`);
    flashMessage(expedition, `Ore mined! +${gained} ore`);
  } else if (target.kind === 'station') {
    const sold = expedition.ore * ORE_PRICE;
    if (expedition.ore > 0) {
      expedition.credits += sold;
      logDiscovery(expedition, world, `Sold ${expedition.ore} ore at Meridian — +${sold} credits.`);
    }
    expedition.ore = 0;
    ship.fuel = SHIP.fuelMax;
    expedition.stranded = false;
    flashMessage(expedition, sold > 0 ? `Docked: refuelled, sold ore for ${sold} credits` : 'Docked: tanks refuelled');
  }
}

export function doScan(world, ship, expedition) {
  if (!fireScan(ship)) return;
  const { anomaly, dist } = nearestAnomaly(world, ship.x, ship.y);
  if (anomaly && dist < SCAN_RANGE) {
    anomaly.scanned = true;
    expedition.data += DATA_PER_ANOMALY;
    logDiscovery(expedition, world, `${anomaly.name} scanned — ${DATA_PER_ANOMALY} data, signal decoded.`);
    flashMessage(expedition, `${anomaly.name} decoded! +${DATA_PER_ANOMALY} data`);
  } else {
    flashMessage(expedition, 'Scan pulse out — nothing new in range');
  }
}

export function stepExpedition(world, ship, expedition, dt) {
  world.time += dt;
  if (expedition.messageLife > 0) expedition.messageLife -= dt;
  for (const rock of world.asteroids) rock.rotation += rock.spin * dt;
  if (!expedition.complete && world.surveyedCount() >= SURVEY_TARGET) {
    expedition.complete = true;
    logDiscovery(expedition, world, 'ALL SIX WORLDS SURVEYED — expedition complete.');
  }
  if (!expedition.complete && ship.fuel <= 0 && Math.hypot(ship.vx, ship.vy) < 12) {
    expedition.stranded = true;
  }
}

export function expeditionScore(expedition, world) {
  const timeBonus = Math.max(0, 900 - Math.floor(world.time));
  return expedition.data * 10 + expedition.ore * 5 + expedition.credits + timeBonus;
}
