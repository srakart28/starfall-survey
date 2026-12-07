// Starfall Survey — every pixel: the star map, the ship, the HUD with its
// resource figures, the discovery log and the title / end screens.

import { COLORS, SHIP, VIEW, WORLD } from './config.js';
import { expeditionScore, interactTarget } from './survey.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_COMPLETE = 'complete';
export const SCREEN_STRANDED = 'stranded';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = COLORS.hudPanel;
  ctx.strokeStyle = COLORS.hudBorder;
  ctx.lineWidth = 1;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
}

function cameraFor(ship) {
  return {
    x: Math.max(0, Math.min(WORLD.width - VIEW.width, ship.x - VIEW.width / 2)),
    y: Math.max(0, Math.min(WORLD.height - VIEW.height, ship.y - VIEW.height / 2)),
  };
}

function drawStarfield(ctx, world, cam) {
  const gradient = ctx.createRadialGradient(
    VIEW.width / 2, VIEW.height / 2, 100, VIEW.width / 2, VIEW.height / 2, 900,
  );
  gradient.addColorStop(0, COLORS.spaceEdge);
  gradient.addColorStop(1, COLORS.space);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  for (const nebula of world.nebulae) {
    const sx = nebula.x - cam.x;
    const sy = nebula.y - cam.y;
    if (sx < -nebula.radius || sx > VIEW.width + nebula.radius) continue;
    if (sy < -nebula.radius || sy > VIEW.height + nebula.radius) continue;
    const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, nebula.radius);
    glow.addColorStop(0, nebula.color);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = nebula.alpha;
    ctx.fillStyle = glow;
    ctx.fillRect(sx - nebula.radius, sy - nebula.radius, nebula.radius * 2, nebula.radius * 2);
  }
  ctx.globalAlpha = 1;
  for (const star of world.stars) {
    const sx = (star.x - cam.x * star.depth + VIEW.width * 2) % (VIEW.width + 40) - 20;
    const sy = (star.y - cam.y * star.depth + VIEW.height * 2) % (VIEW.height + 40) - 20;
    const twinkle = 0.55 + 0.45 * Math.sin(world.time * 1.5 + star.twinkle);
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx, sy, star.size, star.size);
  }
  ctx.globalAlpha = 1;
}

function drawPlanet(ctx, planet, cam, time) {
  const sx = planet.x - cam.x;
  const sy = planet.y - cam.y;
  if (sx < -planet.radius - 60 || sx > VIEW.width + planet.radius + 60) return;
  if (sy < -planet.radius - 60 || sy > VIEW.height + planet.radius + 60) return;
  const glow = ctx.createRadialGradient(sx, sy, planet.radius * 0.7, sx, sy, planet.radius * 1.7);
  glow.addColorStop(0, planet.glow);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = glow;
  ctx.fillRect(sx - planet.radius * 1.8, sy - planet.radius * 1.8, planet.radius * 3.6, planet.radius * 3.6);
  ctx.globalAlpha = 1;
  if (planet.hasRing) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(-0.35);
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 5;
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.ellipse(0, 0, planet.radius * 1.55, planet.radius * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }
  const body = ctx.createRadialGradient(
    sx - planet.radius * 0.35, sy - planet.radius * 0.35, planet.radius * 0.1, sx, sy, planet.radius,
  );
  body.addColorStop(0, planet.base);
  body.addColorStop(1, planet.land);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(sx, sy, planet.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (const crater of planet.craters) {
    const cx = sx + Math.cos(crater.angle) * crater.dist * planet.radius;
    const cy = sy + Math.sin(crater.angle) * crater.dist * planet.radius;
    ctx.beginPath();
    ctx.arc(cx, cy, crater.radius * planet.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(sx, sy, planet.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(planet.name, sx, sy - planet.radius - 12);
  if (planet.surveyed) {
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('✓ SURVEYED', sx, sy + planet.radius + 22);
  } else {
    ctx.fillStyle = COLORS.hudAccent;
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('unsurveyed world', sx, sy + planet.radius + 22);
  }
  void time;
}

function drawStation(ctx, station, cam) {
  const sx = station.x - cam.x;
  const sy = station.y - cam.y;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(-26, -8, 52, 16);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(-8, -26, 16, 52);
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2fa8d8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, station.radius, 0, Math.PI * 2);
  ctx.setLineDash([6, 6]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(station.name, sx, sy - station.radius - 10);
}

function drawAsteroid(ctx, rock, cam) {
  const sx = rock.x - cam.x;
  const sy = rock.y - cam.y;
  if (sx < -40 || sx > VIEW.width + 40 || sy < -40 || sy > VIEW.height + 40) return;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(rock.rotation);
  ctx.beginPath();
  for (const point of rock.points) {
    const px = Math.cos(point.a) * point.r * rock.radius;
    const py = Math.sin(point.a) * point.r * rock.radius;
    if (point === rock.points[0]) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = rock.depleted ? '#3f3f46' : '#78716c';
  ctx.fill();
  ctx.strokeStyle = '#a8a29e';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
  if (!rock.depleted) {
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ORE', sx, sy - rock.radius - 6);
  }
}

function drawAnomaly(ctx, anomaly, cam, time) {
  const sx = anomaly.x - cam.x;
  const sy = anomaly.y - cam.y;
  if (anomaly.scanned) return;
  const pulse = 1 + 0.25 * Math.sin(time * 3);
  const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, anomaly.radius * 2.4 * pulse);
  glow.addColorStop(0, 'rgba(167,139,250,0.55)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sx - 70, sy - 70, 140, 140);
  ctx.strokeStyle = '#a78bfa';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(sx, sy, anomaly.radius * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ddd6fe';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('? ' + anomaly.name, sx, sy - anomaly.radius - 10);
}

function drawShip(ctx, ship, cam) {
  const sx = ship.x - cam.x;
  const sy = ship.y - cam.y;
  for (const puff of ship.trail) {
    const alpha = Math.max(0, puff.life / 0.45) * 0.5;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(puff.x - cam.x, puff.y - cam.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (ship.scan) {
    ctx.strokeStyle = COLORS.scanRing;
    ctx.globalAlpha = Math.max(0, ship.scan.life);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ship.scan.x - cam.x, ship.scan.y - cam.y, ship.scan.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(ship.angle + Math.PI / 2);
  if (ship.thrusting) {
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.moveTo(-6, 12);
    ctx.lineTo(0, 26 + Math.random() * 6);
    ctx.lineTo(6, 12);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e2e8f0';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -17);
  ctx.lineTo(11, 12);
  ctx.lineTo(0, 6);
  ctx.lineTo(-11, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath();
  ctx.arc(0, -2, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawNavLine(ctx, world, ship, cam, navTarget) {
  if (!navTarget) return;
  ctx.save();
  ctx.strokeStyle = COLORS.navLine;
  ctx.globalAlpha = 0.55;
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ship.x - cam.x, ship.y - cam.y);
  ctx.lineTo(navTarget.x - cam.x, navTarget.y - cam.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function drawHud(ctx, world, ship, expedition, screen) {
  panel(ctx, 12, 12, 460, 86);
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('STARFALL SURVEY', 26, 36);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = COLORS.hudDim;
  ctx.fillText(`Surveyed ${world.surveyedCount()}/6 worlds`, 26, 58);
  ctx.fillText(`Time ${Math.floor(world.time / 60)}:${Math.floor(world.time % 60).toString().padStart(2, '0')}`, 26, 78);
  const fuelWidth = 150;
  const fuelColor = ship.fuel < 25 ? COLORS.fuelLow : COLORS.fuelGood;
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  roundRect(ctx, 300, 24, fuelWidth, 12, 6);
  ctx.fill();
  ctx.fillStyle = fuelColor;
  roundRect(ctx, 300, 24, (fuelWidth * ship.fuel) / SHIP.fuelMax, 12, 6);
  ctx.fill();
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(`FUEL ${Math.ceil(ship.fuel)}`, 300, 52);
  ctx.fillText(`ORE ${expedition.ore}`, 300, 72);
  ctx.fillText(`DATA ${expedition.data}`, 372, 72);
  ctx.fillStyle = COLORS.hudAccent;
  ctx.fillText(`CREDITS ${expedition.credits}`, 372, 52);

  panel(ctx, VIEW.width - 268, 12, 256, 196);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('DISCOVERY LOG', VIEW.width - 254, 34);
  ctx.font = '12px system-ui, sans-serif';
  const entries = expedition.log.slice(0, 7);
  if (entries.length === 0) {
    ctx.fillStyle = COLORS.hudDim;
    ctx.fillText('No discoveries yet.', VIEW.width - 254, 56);
    ctx.fillText('Fly to a planet and press E.', VIEW.width - 254, 74);
  }
  entries.forEach((entry, i) => {
    const y = 56 + i * 20;
    ctx.fillStyle = COLORS.hudAccent;
    ctx.fillText(entry.at, VIEW.width - 254, y);
    ctx.fillStyle = COLORS.hudText;
    const text = entry.text.length > 34 ? entry.text.slice(0, 33) + '…' : entry.text;
    ctx.fillText(text, VIEW.width - 206, y);
  });

  drawMinimap(ctx, world, ship);

  if (screen === SCREEN_PLAY) {
    const target = interactTarget(world, ship);
    if (target) {
      ctx.font = 'bold 15px system-ui, sans-serif';
      const width = ctx.measureText(target.label).width + 28;
      panel(ctx, (VIEW.width - width) / 2, VIEW.height - 96, width, 34);
      ctx.fillStyle = COLORS.hudAccent;
      ctx.textAlign = 'center';
      ctx.fillText(target.label, VIEW.width / 2, VIEW.height - 73);
      ctx.textAlign = 'left';
    }
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WASD / arrows — thrust    SPACE — scan pulse    E — survey / mine / dock    Click a planet to plot a course', VIEW.width / 2, VIEW.height - 14);
    ctx.textAlign = 'left';
  }
  if (expedition.messageLife > 0 && expedition.message) {
    ctx.font = 'bold 16px system-ui, sans-serif';
    const width = ctx.measureText(expedition.message).width + 30;
    panel(ctx, (VIEW.width - width) / 2, 116, width, 36);
    ctx.fillStyle = COLORS.hudAccent;
    ctx.textAlign = 'center';
    ctx.fillText(expedition.message, VIEW.width / 2, 139);
    ctx.textAlign = 'left';
  }
}

function drawMinimap(ctx, world, ship) {
  const mapX = 12;
  const mapY = VIEW.height - 132;
  const mapW = 190;
  const mapH = 120;
  panel(ctx, mapX, mapY, mapW, mapH);
  const scaleX = mapW / WORLD.width;
  const scaleY = mapH / WORLD.height;
  ctx.fillStyle = '#7dd3fc';
  for (const planet of world.planets) {
    ctx.beginPath();
    ctx.arc(mapX + planet.x * scaleX, mapY + planet.y * scaleY, planet.surveyed ? 4 : 3, 0, Math.PI * 2);
    ctx.fillStyle = planet.surveyed ? '#4ade80' : planet.glow;
    ctx.fill();
  }
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(mapX + world.station.x * scaleX, mapY + world.station.y * scaleY, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(mapX + ship.x * scaleX, mapY + ship.y * scaleY, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('STAR CHART', mapX + 8, mapY + 14);
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(3, 6, 18, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.fillText('STARFALL SURVEY', VIEW.width / 2, 240);
  ctx.fillStyle = COLORS.hudAccent;
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('Chart six unknown worlds. Mind your fuel. Bring back the story.', VIEW.width / 2, 282);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('Survey every planet, mine the belt, decode the anomalies', VIEW.width / 2, 330);
  ctx.fillText('Dock at Meridian Station to refuel and sell ore', VIEW.width / 2, 356);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('Press ENTER or click to launch', VIEW.width / 2, 420);
  ctx.textAlign = 'left';
}

function drawEnd(ctx, world, expedition, title, lines) {
  ctx.fillStyle = 'rgba(3, 6, 18, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText(title, VIEW.width / 2, 220);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = COLORS.hudText;
  lines.forEach((line, i) => {
    ctx.fillText(line, VIEW.width / 2, 272 + i * 30);
  });
  ctx.fillStyle = COLORS.hudAccent;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(`FINAL SCORE  ${expeditionScore(expedition, world)}`, VIEW.width / 2, 272 + lines.length * 30 + 16);
  ctx.fillStyle = '#ffffff';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('Press R to fly again', VIEW.width / 2, 272 + lines.length * 30 + 56);
  ctx.textAlign = 'left';
}

export function render(ctx, world, ship, expedition, screen, navTarget) {
  const cam = cameraFor(ship);
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawStarfield(ctx, world, cam);
  drawNavLine(ctx, world, ship, cam, navTarget);
  for (const planet of world.planets) drawPlanet(ctx, planet, cam, world.time);
  drawStation(ctx, world.station, cam);
  for (const rock of world.asteroids) drawAsteroid(ctx, rock, cam);
  for (const anomaly of world.anomalies) drawAnomaly(ctx, anomaly, cam, world.time);
  drawShip(ctx, ship, cam);
  drawHud(ctx, world, ship, expedition, screen);
  if (screen === SCREEN_TITLE) drawTitle(ctx, world);
  if (screen === SCREEN_COMPLETE) {
    drawEnd(ctx, world, expedition, 'SURVEY COMPLETE', [
      `All six worlds charted in ${Math.floor(world.time / 60)}:${Math.floor(world.time % 60).toString().padStart(2, '0')}`,
      `Data ${expedition.data}   Ore ${expedition.ore}   Credits ${expedition.credits}`,
      `Discoveries logged: ${expedition.log.length}`,
    ]);
  }
  if (screen === SCREEN_STRANDED) {
    drawEnd(ctx, world, expedition, 'STRANDED IN THE DARK', [
      'Fuel exhausted, drifting between the stars.',
      `Worlds surveyed: ${world.surveyedCount()} of 6`,
      'Meridian Station could have saved you — dock to refuel.',
    ]);
  }
}
