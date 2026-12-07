// Starfall Survey — the screenshot scenes behind ?shot=start|survey|rich|
// complete. Each one plays the real rules forward from a fresh world for a
// fixed number of steps, steered by a velocity-controller autopilot that
// flies to planets, surveys them, mines the belt, scans anomalies and
// docks to refuel, so every frame is what a real game looks like and the
// same seed always gives the same frame.

import { SCREEN_COMPLETE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { doInteract, doScan, stepExpedition } from './survey.js';
import { stepShip } from './ship.js';

const STEP = 1 / 60;

// Steer toward a point: thrust along the gap between the velocity we want
// (faster when far, gentle when close) and the velocity we have.
function steeringVector(ship, target) {
  const dx = target.x - ship.x;
  const dy = target.y - ship.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 12) return { x: 0, y: 0 };
  const want = Math.min(320, dist * 1.1);
  const dvx = (dx / dist) * want - ship.vx;
  const dvy = (dy / dist) * want - ship.vy;
  const mag = Math.hypot(dvx, dvy);
  if (mag < 8) return { x: 0, y: 0 };
  return { x: dvx / mag, y: dvy / mag };
}

function makePilot(ship) {
  let target = null;
  return {
    setTarget(point) {
      target = point;
    },
    thrustVector() {
      return target ? steeringVector(ship, target) : { x: 0, y: 0 };
    },
  };
}

// Fly the queue of objectives until it is empty or the step budget runs
// out. Objectives: { kind: 'planet'|'asteroid'|'anomaly'|'station', at }.
// The pilot diverts to Meridian Station whenever fuel runs low.
function flyObjectives(world, ship, expedition, objectives, maxSteps) {
  const pilot = makePilot(ship);
  let index = 0;
  let refuelling = false;
  for (let step = 0; step < maxSteps; step += 1) {
    if (expedition.complete) break;
    let goal = objectives[index];
    if (!goal) break;
    const station = world.station;
    const stationDist = Math.hypot(station.x - ship.x, station.y - ship.y);
    if (!refuelling && ship.fuel < 38 && stationDist > station.radius + 60) {
      refuelling = true;
    }
    if (refuelling) {
      pilot.setTarget(station);
      stepShip(ship, pilot, STEP);
      stepExpedition(world, ship, expedition, STEP);
      if (stationDist < station.radius + 60) {
        doInteract(world, ship, expedition);
        refuelling = false;
      }
      continue;
    }
    const dist = Math.hypot(goal.at.x - ship.x, goal.at.y - ship.y);
    const reach = goal.kind === 'planet' ? goal.at.radius + 50
      : goal.kind === 'station' ? station.radius + 50
      : goal.kind === 'anomaly' ? 240
      : 50;
    if (dist < reach) {
      if (goal.kind === 'anomaly') doScan(world, ship, expedition);
      else doInteract(world, ship, expedition);
      index += 1;
      continue;
    }
    pilot.setTarget(goal.at);
    stepShip(ship, pilot, STEP);
    stepExpedition(world, ship, expedition, STEP);
    if (expedition.stranded) break;
  }
}

function planetObjective(world, id) {
  const planet = world.planets.find((p) => p.id === id);
  return { kind: 'planet', at: planet };
}

function asteroidObjective(world) {
  const rock = world.asteroids.find((r) => !r.depleted);
  return rock ? { kind: 'asteroid', at: rock } : null;
}

function anomalyObjective(world) {
  const anomaly = world.anomalies.find((a) => !a.scanned);
  return anomaly ? { kind: 'anomaly', at: anomaly } : null;
}

/**
 * Set the world to the named scene (start, survey, rich or complete) and
 * return the screen to draw over it.
 */
export function stageShot(name, world, ship, expedition) {
  if (name === 'survey') {
    const objectives = [
      planetObjective(world, 'glaciem'),
      anomalyObjective(world),
      asteroidObjective(world),
      planetObjective(world, 'aurelia'),
    ].filter(Boolean);
    flyObjectives(world, ship, expedition, objectives, 60 * 150);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'rich') {
    const objectives = [
      planetObjective(world, 'embera'),
      planetObjective(world, 'umbra'),
      asteroidObjective(world),
      anomalyObjective(world),
      planetObjective(world, 'verdantia'),
    ].filter(Boolean);
    flyObjectives(world, ship, expedition, objectives, 60 * 240);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'complete') {
    const objectives = world.planets.map((planet) => ({ kind: 'planet', at: planet }));
    objectives.splice(2, 0, anomalyObjective(world), asteroidObjective(world));
    flyObjectives(world, ship, expedition, objectives.filter(Boolean), 60 * 420);
    return { screen: expedition.complete ? SCREEN_COMPLETE : SCREEN_PLAY };
  }
  const pilot = makePilot(ship);
  pilot.setTarget({ x: ship.x + 260, y: ship.y - 120 });
  for (let step = 0; step < 60 * 5; step += 1) {
    stepShip(ship, pilot, STEP);
    stepExpedition(world, ship, expedition, STEP);
  }
  return { screen: SCREEN_TITLE };
}
