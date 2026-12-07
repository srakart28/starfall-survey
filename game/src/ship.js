// Starfall Survey — the survey ship: thrust, drift, fuel and the scan
// pulse. Physics only; the rules of what a scan finds live in survey.js.

import { SHIP } from './config.js';

export function createShip(startX, startY) {
  return {
    x: startX,
    y: startY,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    fuel: SHIP.fuelMax,
    thrusting: false,
    scan: null,
    trail: [],
  };
}

export function stepShip(ship, input, dt) {
  const vector = input.thrustVector();
  ship.thrusting = (vector.x !== 0 || vector.y !== 0) && ship.fuel > 0;
  if (ship.thrusting) {
    ship.vx += vector.x * SHIP.thrust * dt;
    ship.vy += vector.y * SHIP.thrust * dt;
    ship.fuel = Math.max(0, ship.fuel - SHIP.fuelBurn * dt);
    ship.angle = Math.atan2(vector.y, vector.x);
    ship.trail.push({ x: ship.x, y: ship.y, life: 0.45 });
  }
  const drag = Math.exp(-SHIP.drag * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.x = Math.max(20, Math.min(3580, ship.x));
  ship.y = Math.max(20, Math.min(2580, ship.y));
  for (const puff of ship.trail) puff.life -= dt;
  ship.trail = ship.trail.filter((puff) => puff.life > 0);
  if (ship.scan) {
    ship.scan.radius += 520 * dt;
    ship.scan.life -= dt;
    if (ship.scan.life <= 0) ship.scan = null;
  }
  return speed;
}

export function fireScan(ship) {
  if (ship.fuel < SHIP.scanCost || ship.scan) return false;
  ship.fuel -= SHIP.scanCost;
  ship.scan = { x: ship.x, y: ship.y, radius: 20, life: 1.1 };
  return true;
}
