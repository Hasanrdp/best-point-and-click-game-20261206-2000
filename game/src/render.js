// Drawing only: the world's state and the current screen in, pixels out. The
// 1280x720 stage is scaled to fit the window and centred, the margin filled
// with the backdrop colour. Everything is painted with the canvas alone —
// gradients, shapes and text — so the game ships no image files at all.
// A dusk island: a striped lighthouse, a stone cottage, a brass telescope,
// a sea-chest, Oyen the cat, and Mira in her yellow coat.

import { BAR, FIELD, FONT, GROUND_Y, HORIZON_Y, HOTSPOTS, PALETTE, SCENERY, SLOT, UI_FONT, WALK } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function wrapText(context, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (context.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align, font) {
    context.font = `${size}px ${font ?? UI_FONT}`;
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function roundRect(x, y, w, h, r) {
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + w, y, x + w, y + h, r);
    context.arcTo(x + w, y + h, x, y + h, r);
    context.arcTo(x, y + h, x, y, r);
    context.arcTo(x, y, x + w, y, r);
    context.closePath();
  }

  function drawSky(state, dawn) {
    const sky = context.createLinearGradient(0, 0, 0, HORIZON_Y + 40);
    if (dawn) {
      sky.addColorStop(0, '#2a3358');
      sky.addColorStop(0.55, '#8a5a6e');
      sky.addColorStop(1, '#e8a34c');
    } else {
      sky.addColorStop(0, PALETTE.skyTop);
      sky.addColorStop(0.55, PALETTE.skyMid);
      sky.addColorStop(1, PALETTE.skyLow);
    }
    context.fillStyle = sky;
    context.fillRect(0, 0, FIELD.width, HORIZON_Y + 40);

    for (const star of state.stars) {
      const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(state.elapsed * star.speed + star.phase));
      context.globalAlpha = dawn ? twinkle * 0.25 : twinkle;
      context.fillStyle = PALETTE.star;
      context.beginPath();
      context.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;

    // The low moon, big and pale, over the sea.
    context.fillStyle = PALETTE.moon;
    context.beginPath();
    context.arc(212, 128, 46, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.moonShade;
    context.beginPath();
    context.arc(196, 116, 9, 0, Math.PI * 2);
    context.arc(228, 142, 12, 0, Math.PI * 2);
    context.arc(214, 152, 6, 0, Math.PI * 2);
    context.fill();

    // Slow clouds, drifting on the dusk.
    context.fillStyle = dawn ? 'rgba(232, 163, 76, 0.25)' : 'rgba(58, 45, 85, 0.55)';
    for (let i = 0; i < 3; i += 1) {
      const cx = ((state.elapsed * 6 + i * 480) % 1500) - 120;
      const cy = 70 + i * 62;
      context.beginPath();
      context.ellipse(cx, cy, 150, 20, 0, 0, Math.PI * 2);
      context.ellipse(cx + 90, cy + 8, 110, 16, 0, 0, Math.PI * 2);
      context.fill();
    }

    // The glow where the sun has gone down.
    const glow = context.createRadialGradient(640, HORIZON_Y, 20, 640, HORIZON_Y, 420);
    glow.addColorStop(0, dawn ? 'rgba(232, 163, 76, 0.55)' : 'rgba(232, 163, 76, 0.4)');
    glow.addColorStop(1, 'rgba(232, 163, 76, 0)');
    context.fillStyle = glow;
    context.fillRect(180, HORIZON_Y - 220, 920, 260);
  }

  function drawSea(state, dawn) {
    const sea = context.createLinearGradient(0, HORIZON_Y, 0, 560);
    sea.addColorStop(0, PALETTE.seaShallow);
    sea.addColorStop(1, PALETTE.seaDeep);
    context.fillStyle = sea;
    context.fillRect(0, HORIZON_Y, FIELD.width, 560 - HORIZON_Y);

    for (const glint of state.glints) {
      const shimmer = 0.12 + 0.2 * Math.abs(Math.sin(state.elapsed * glint.speed + glint.phase));
      context.globalAlpha = shimmer;
      context.strokeStyle = PALETTE.seaGlint;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(glint.x, glint.y);
      context.lineTo(glint.x + glint.len, glint.y);
      context.stroke();
    }
    context.globalAlpha = 1;

    // The three waiting boats, each with its own small lamp.
    for (const boat of SCENERY.boats) {
      context.fillStyle = '#101826';
      context.beginPath();
      context.moveTo(boat.x - 34, boat.y);
      context.lineTo(boat.x + 34, boat.y);
      context.lineTo(boat.x + 24, boat.y + 12);
      context.lineTo(boat.x - 24, boat.y + 12);
      context.closePath();
      context.fill();
      context.strokeStyle = '#101826';
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(boat.x, boat.y);
      context.lineTo(boat.x, boat.y - boat.sail - 6);
      context.stroke();
      context.fillStyle = dawn ? '#e8ddc9' : '#c9bfa5';
      context.beginPath();
      context.moveTo(boat.x, boat.y - boat.sail - 6);
      context.lineTo(boat.x + 18, boat.y - 4);
      context.lineTo(boat.x, boat.y - 4);
      context.closePath();
      context.fill();
      const lampGlow = state.flags.lanternLit ? 1 : 0.55 + 0.3 * Math.sin(state.elapsed * 2 + boat.x);
      context.globalAlpha = lampGlow;
      context.fillStyle = PALETTE.lampGlow;
      context.beginPath();
      context.arc(boat.x + 26, boat.y - 2, 3.5, 0, Math.PI * 2);
      context.fill();
      context.globalAlpha = 1;
    }
  }

  function drawIsland(state) {
    // The headland: a dark hill rising from the sea to the ground line.
    context.fillStyle = PALETTE.island;
    context.beginPath();
    context.moveTo(0, 560);
    context.bezierCurveTo(220, 520, 420, 548, 640, 536);
    context.bezierCurveTo(860, 524, 1060, 552, 1280, 528);
    context.lineTo(1280, 720);
    context.lineTo(0, 720);
    context.closePath();
    context.fill();

    context.fillStyle = PALETTE.islandTop;
    context.beginPath();
    context.moveTo(0, 560);
    context.bezierCurveTo(220, 520, 420, 548, 640, 536);
    context.bezierCurveTo(860, 524, 1060, 552, 1280, 528);
    context.lineTo(1280, 544);
    context.bezierCurveTo(1060, 566, 860, 540, 640, 552);
    context.bezierCurveTo(420, 564, 220, 536, 0, 576);
    context.closePath();
    context.fill();

    // Grass tufts and rocks along the top of the hill.
    context.strokeStyle = PALETTE.grass;
    context.lineWidth = 2;
    for (let i = 0; i < 26; i += 1) {
      const gx = 30 + i * 48 + ((i * 37) % 23);
      const gy = 540 + ((i * 53) % 18);
      context.beginPath();
      context.moveTo(gx, gy);
      context.lineTo(gx - 4, gy - 10);
      context.moveTo(gx + 3, gy);
      context.lineTo(gx + 5, gy - 12);
      context.moveTo(gx + 7, gy);
      context.lineTo(gx + 10, gy - 9);
      context.stroke();
    }
    context.fillStyle = PALETTE.rock;
    for (const rock of [{ x: 520, y: 596, r: 12 }, { x: 900, y: 606, r: 16 }, { x: 60, y: 620, r: 10 }, { x: 1180, y: 600, r: 13 }]) {
      context.beginPath();
      context.ellipse(rock.x, rock.y, rock.r, rock.r * 0.62, 0, 0, Math.PI * 2);
      context.fill();
    }

    // The worn path from the cottage door to the tower.
    context.fillStyle = PALETTE.path;
    for (let i = 0; i < 12; i += 1) {
      const px = 300 + i * 62;
      const py = 636 + ((i % 2 === 0) ? -3 : 3);
      context.beginPath();
      context.ellipse(px, py, 16, 5, 0, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawCottage(state) {
    const c = SCENERY.cottage;
    // Walls of pale stone, roof of warm thatch, chimney with drifting smoke.
    context.fillStyle = PALETTE.cottageWall;
    context.fillRect(c.x, c.y + 62, c.w, c.h - 62);
    context.strokeStyle = PALETTE.cottageStone;
    context.lineWidth = 2;
    for (let row = 0; row < 5; row += 1) {
      const y = c.y + 84 + row * 30;
      context.beginPath();
      context.moveTo(c.x, y);
      context.lineTo(c.x + c.w, y);
      context.stroke();
      for (let col = 0; col < 4; col += 1) {
        const x = c.x + ((row % 2 === 0) ? 34 : 68) + col * 62;
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x, y + 30);
        context.stroke();
      }
    }
    context.fillStyle = PALETTE.cottageRoof;
    context.beginPath();
    context.moveTo(c.x - 18, c.y + 68);
    context.lineTo(c.x + c.w / 2, c.y);
    context.lineTo(c.x + c.w + 18, c.y + 68);
    context.closePath();
    context.fill();
    context.strokeStyle = '#5a362c';
    context.lineWidth = 3;
    for (let i = 0; i < 5; i += 1) {
      context.beginPath();
      context.moveTo(c.x + 30 + i * 52, c.y + 56);
      context.lineTo(c.x + 44 + i * 52, c.y + 14);
      context.stroke();
    }

    // Chimney and its smoke, puffing on the evening air.
    context.fillStyle = PALETTE.cottageStone;
    context.fillRect(c.x + c.w - 62, c.y - 26, 26, 44);
    for (let i = 0; i < 4; i += 1) {
      const age = ((state.smoke * 0.5 + i * 0.25) % 1);
      const sx = c.x + c.w - 49 + age * 26 + Math.sin(age * 9) * 6;
      const sy = c.y - 30 - age * 66;
      context.globalAlpha = 0.35 * (1 - age);
      context.fillStyle = '#c9c2b2';
      context.beginPath();
      context.arc(sx, sy, 7 + age * 10, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;

    // The warm window, and the door Oyen guards.
    context.fillStyle = PALETTE.windowGlow;
    roundRect(c.x + 36, c.y + 96, 56, 56, 6);
    context.fill();
    context.strokeStyle = PALETTE.door;
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(c.x + 64, c.y + 96);
    context.lineTo(c.x + 64, c.y + 152);
    context.moveTo(c.x + 36, c.y + 124);
    context.lineTo(c.x + 92, c.y + 124);
    context.stroke();
    context.fillStyle = PALETTE.door;
    roundRect(c.x + 168, c.y + 92, 58, 128, 8);
    context.fill();
    context.fillStyle = PALETTE.brass;
    context.beginPath();
    context.arc(c.x + 214, c.y + 158, 4, 0, Math.PI * 2);
    context.fill();
  }

  function drawChest(state) {
    const open = state.flags.chestOpen;
    const x = 430;
    const y = 588;
    if (open) {
      const glow = context.createRadialGradient(x + 48, y + 20, 4, x + 48, y + 20, 70);
      glow.addColorStop(0, 'rgba(255, 207, 110, 0.5)');
      glow.addColorStop(1, 'rgba(255, 207, 110, 0)');
      context.fillStyle = glow;
      context.fillRect(x - 22, y - 50, 140, 130);
    }
    context.fillStyle = PALETTE.chestWood;
    roundRect(x, y, 96, 52, 8);
    context.fill();
    context.fillStyle = '#5e3d20';
    context.fillRect(x, y, 96, 10);
    context.fillStyle = PALETTE.chestBand;
    context.fillRect(x + 12, y, 8, 52);
    context.fillRect(x + 76, y, 8, 52);
    context.fillRect(x, y + 22, 96, 6);
    if (open) {
      context.save();
      context.translate(x + 8, y + 4);
      context.rotate(-0.9);
      context.fillStyle = '#8a5f36';
      roundRect(-6, -26, 100, 28, 10);
      context.fill();
      context.restore();
      context.fillStyle = PALETTE.lampGlow;
      context.beginPath();
      context.arc(x + 48, y + 14, 7, 0, Math.PI * 2);
      context.fill();
    } else {
      context.fillStyle = '#8a5f36';
      context.beginPath();
      context.moveTo(x, y);
      context.quadraticCurveTo(x + 48, y - 26, x + 96, y);
      context.lineTo(x + 96, y + 8);
      context.lineTo(x, y + 8);
      context.closePath();
      context.fill();
      context.fillStyle = PALETTE.chestBand;
      context.fillRect(x + 12, y - 8, 8, 16);
      context.fillRect(x + 76, y - 8, 8, 16);
      context.fillStyle = PALETTE.brassDark;
      context.beginPath();
      context.arc(x + 48, y + 12, 8, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#2a1c10';
      context.beginPath();
      context.arc(x + 48, y + 12, 3.5, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawTelescope(state) {
    const t = SCENERY.telescope;
    context.strokeStyle = '#3a2f22';
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(t.x, t.y - 52);
    context.lineTo(t.x - 26, t.y + 8);
    context.moveTo(t.x, t.y - 52);
    context.lineTo(t.x + 26, t.y + 8);
    context.moveTo(t.x, t.y - 52);
    context.lineTo(t.x, t.y + 10);
    context.stroke();
    context.save();
    context.translate(t.x, t.y - 62);
    context.rotate(-0.42);
    const tube = context.createLinearGradient(-58, 0, 58, 0);
    tube.addColorStop(0, PALETTE.brassDark);
    tube.addColorStop(0.5, PALETTE.brass);
    tube.addColorStop(1, PALETTE.brassDark);
    context.fillStyle = tube;
    roundRect(-58, -11, 116, 22, 10);
    context.fill();
    context.fillStyle = PALETTE.lampGlass;
    context.beginPath();
    context.arc(58, 0, 10, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#2a2f3a';
    roundRect(-72, -6, 16, 12, 4);
    context.fill();
    context.restore();
  }

  function drawCat(state) {
    const c = SCENERY.cat;
    const purr = Math.sin(state.elapsed * 3) * 1.5;
    context.fillStyle = PALETTE.catOrange;
    context.beginPath();
    context.ellipse(c.x, c.y - 18, 20, 18, 0, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(c.x + 2, c.y - 42, 14, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.moveTo(c.x - 8, c.y - 50);
    context.lineTo(c.x - 4, c.y - 62);
    context.lineTo(c.x + 2, c.y - 50);
    context.moveTo(c.x + 10, c.y - 50);
    context.lineTo(c.x + 14, c.y - 62);
    context.lineTo(c.x + 18, c.y - 50);
    context.fill();
    context.strokeStyle = PALETTE.catDark;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(c.x + 18, c.y - 6);
    context.quadraticCurveTo(c.x + 40, c.y - 4, c.x + 38, c.y - 24 + purr);
    context.stroke();
    context.fillStyle = '#1c241f';
    context.beginPath();
    context.arc(c.x + 6, c.y - 44, 2, 0, Math.PI * 2);
    context.arc(c.x + 13, c.y - 44, 2, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = PALETTE.catDark;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(c.x - 12, c.y - 30);
    context.lineTo(c.x + 16, c.y - 30);
    context.stroke();
  }

  function drawTower(state, dawn) {
    const t = SCENERY.tower;
    const lit = state.flags.lanternLit;
    // The tapered tower, white and coral bands.
    context.beginPath();
    context.moveTo(t.x + 14, t.y + t.h);
    context.lineTo(t.x + 24, t.y);
    context.lineTo(t.x + t.w - 24, t.y);
    context.lineTo(t.x + t.w - 14, t.y + t.h);
    context.closePath();
    context.fillStyle = PALETTE.towerWhite;
    context.fill();
    context.save();
    context.clip();
    context.fillStyle = PALETTE.towerCoral;
    for (let i = 0; i < 3; i += 1) {
      context.fillRect(t.x, t.y + 96 + i * 150, t.w, 76);
    }
    context.restore();
    context.strokeStyle = 'rgba(42, 47, 58, 0.35)';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(t.x + 14, t.y + t.h);
    context.lineTo(t.x + 24, t.y);
    context.moveTo(t.x + t.w - 14, t.y + t.h);
    context.lineTo(t.x + t.w - 24, t.y);
    context.stroke();

    // The gallery and the lamp room.
    context.fillStyle = PALETTE.towerDark;
    context.fillRect(t.x - 6, t.y - 16, t.w + 12, 18);
    const lampX = t.x + 10;
    const lampY = t.y - 78;
    const lampW = t.w - 20;
    const lampH = 62;
    if (lit) {
      const halo = context.createRadialGradient(lampX + lampW / 2, lampY + lampH / 2, 6, lampX + lampW / 2, lampY + lampH / 2, 150);
      halo.addColorStop(0, 'rgba(255, 207, 110, 0.75)');
      halo.addColorStop(1, 'rgba(255, 207, 110, 0)');
      context.fillStyle = halo;
      context.fillRect(lampX - 110, lampY - 110, lampW + 220, lampH + 220);
    }
    context.fillStyle = lit ? PALETTE.lampGlow : PALETTE.lampGlass;
    roundRect(lampX, lampY, lampW, lampH, 6);
    context.fill();
    context.strokeStyle = PALETTE.towerDark;
    context.lineWidth = 4;
    for (let i = 1; i < 4; i += 1) {
      context.beginPath();
      context.moveTo(lampX + (lampW / 4) * i, lampY);
      context.lineTo(lampX + (lampW / 4) * i, lampY + lampH);
      context.stroke();
    }
    roundRect(lampX, lampY, lampW, lampH, 6);
    context.stroke();
    context.fillStyle = PALETTE.towerDark;
    context.beginPath();
    context.moveTo(lampX - 6, lampY);
    context.lineTo(lampX + lampW / 2, lampY - 22);
    context.lineTo(lampX + lampW + 6, lampY);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.brass;
    context.beginPath();
    context.arc(lampX + lampW / 2, lampY - 26, 4, 0, Math.PI * 2);
    context.fill();

    // The door at the tower's foot.
    context.fillStyle = PALETTE.towerDark;
    roundRect(t.x + t.w / 2 - 16, t.y + t.h - 62, 32, 62, 8);
    context.fill();

    // The beam, sweeping the water once the lamp is lit.
    if (lit) {
      const cx = lampX + lampW / 2;
      const cy = lampY + lampH / 2;
      const angle = state.beamAngle;
      context.save();
      context.translate(cx, cy);
      context.rotate(angle);
      const beam = context.createLinearGradient(0, 0, 560, 0);
      beam.addColorStop(0, 'rgba(255, 207, 110, 0.5)');
      beam.addColorStop(1, 'rgba(255, 207, 110, 0)');
      context.fillStyle = beam;
      context.beginPath();
      context.moveTo(0, -10);
      context.lineTo(560, -64);
      context.lineTo(560, 64);
      context.lineTo(0, 10);
      context.closePath();
      context.fill();
      context.restore();
      // Dawn breaks over the sea once the light is home.
      const dawnGlow = context.createLinearGradient(0, 300, 0, 560);
      dawnGlow.addColorStop(0, 'rgba(232, 163, 76, 0)');
      dawnGlow.addColorStop(1, 'rgba(232, 163, 76, 0.22)');
      context.fillStyle = dawnGlow;
      context.fillRect(0, 300, FIELD.width, 260);
    }
  }

  function drawMira(state) {
    const mira = state.mira;
    const bob = mira.walking ? Math.abs(Math.sin(mira.bobPhase * Math.PI)) * WALK.bob : 0;
    const x = mira.x;
    const y = mira.y - bob;
    context.save();
    context.translate(x, y);
    context.scale(mira.facing, 1);
    // Legs, stepping while she walks.
    const stepSwing = mira.walking ? Math.sin(mira.bobPhase * Math.PI) * 6 : 0;
    context.strokeStyle = '#3a2f22';
    context.lineWidth = 5;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(-3, -26);
    context.lineTo(-3 + stepSwing, 0);
    context.moveTo(4, -26);
    context.lineTo(4 - stepSwing, 0);
    context.stroke();
    // The yellow coat.
    context.fillStyle = PALETTE.coat;
    context.beginPath();
    context.moveTo(-11, -58);
    context.lineTo(11, -58);
    context.lineTo(15, -24);
    context.lineTo(-15, -24);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.coatDark;
    context.fillRect(-15, -28, 30, 4);
    // Arms, swinging a little as she walks.
    context.strokeStyle = PALETTE.coat;
    context.lineWidth = 6;
    context.beginPath();
    context.moveTo(-10, -54);
    context.lineTo(-16, -34 + (mira.walking ? stepSwing * 0.5 : 0));
    context.moveTo(10, -54);
    context.lineTo(16, -34 - (mira.walking ? stepSwing * 0.5 : 0));
    context.stroke();
    // The red scarf, fluttering.
    context.fillStyle = PALETTE.scarf;
    context.fillRect(-9, -60, 18, 6);
    context.beginPath();
    context.moveTo(6, -58);
    context.quadraticCurveTo(18, -54 + (mira.walking ? stepSwing * 0.4 : 0), 20, -46);
    context.lineTo(14, -44);
    context.quadraticCurveTo(10, -52, 4, -56);
    context.closePath();
    context.fill();
    // Her face under the yellow hood.
    context.fillStyle = PALETTE.skin;
    context.beginPath();
    context.arc(2, -68, 10, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.coat;
    context.beginPath();
    context.arc(0, -70, 13, Math.PI * 0.9, Math.PI * 2.1);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.hair;
    context.beginPath();
    context.arc(4, -72, 6, Math.PI, Math.PI * 2);
    context.fill();
    context.fillStyle = '#1c241f';
    context.beginPath();
    context.arc(6, -68, 1.4, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawFireflies(state) {
    const lit = state.flags.lanternLit;
    const home = lit ? { x: 1071, y: 100 } : { x: state.mira.x + 14, y: state.mira.y - 52 };
    for (const fly of state.flies) {
      const fx = home.x + Math.sin(state.elapsed * fly.speed + fly.phase) * 34;
      const fy = home.y + Math.cos(state.elapsed * fly.speed * 1.3 + fly.phase) * 22;
      const glow = 0.5 + 0.5 * Math.sin(state.elapsed * 2.4 + fly.phase * 3);
      context.globalAlpha = 0.35 + 0.6 * glow;
      context.fillStyle = PALETTE.lampGlow;
      context.beginPath();
      context.arc(fx, fy, 2.6, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function drawHotspotHints(state, screen) {
    if (screen !== SCREEN_PLAY && screen !== SCREEN_TITLE) return;
    const pulse = 0.5 + 0.2 * Math.sin(state.elapsed * 2.2);
    for (const spot of HOTSPOTS) {
      if (spot.id === 'boats') continue;
      const cx = spot.rect.x + spot.rect.w / 2;
      const cy = spot.rect.y + spot.rect.h / 2;
      const hovered = state.hovered === spot.id || state.focused === spot.id;
      context.globalAlpha = hovered ? 0.95 : pulse;
      context.strokeStyle = PALETTE.accent;
      context.lineWidth = hovered ? 3 : 2;
      context.beginPath();
      context.arc(cx, cy, hovered ? 26 : 20, 0, Math.PI * 2);
      context.stroke();
      context.globalAlpha = hovered ? 1 : pulse * 1.4;
      context.fillStyle = PALETTE.accent;
      context.beginPath();
      context.arc(cx, cy, 3, 0, Math.PI * 2);
      context.fill();
      if (state.focused === spot.id) {
        context.globalAlpha = 1;
        context.setLineDash([6, 5]);
        context.strokeStyle = PALETTE.text;
        context.lineWidth = 2;
        context.beginPath();
        context.arc(cx, cy, 32, 0, Math.PI * 2);
        context.stroke();
        context.setLineDash([]);
      }
    }
    context.globalAlpha = 1;
  }

  function drawItemIcon(itemId, x, y, size) {
    if (itemId === 'key') {
      context.strokeStyle = PALETTE.brass;
      context.lineWidth = 4;
      context.beginPath();
      context.arc(x + size * 0.32, y + size * 0.38, size * 0.2, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.moveTo(x + size * 0.46, y + size * 0.5);
      context.lineTo(x + size * 0.85, y + size * 0.82);
      context.moveTo(x + size * 0.72, y + size * 0.7);
      context.lineTo(x + size * 0.72, y + size * 0.86);
      context.moveTo(x + size * 0.8, y + size * 0.62);
      context.lineTo(x + size * 0.86, y + size * 0.7);
      context.stroke();
    } else if (itemId === 'fireflies') {
      context.strokeStyle = PALETTE.brass;
      context.lineWidth = 3;
      roundRect(x + size * 0.24, y + size * 0.2, size * 0.52, size * 0.62, size * 0.1);
      context.stroke();
      context.fillStyle = PALETTE.lampGlow;
      for (let i = 0; i < 3; i += 1) {
        context.beginPath();
        context.arc(x + size * (0.38 + i * 0.12), y + size * (0.5 + (i % 2) * 0.1), 3, 0, Math.PI * 2);
        context.fill();
      }
      context.fillStyle = PALETTE.brassDark;
      context.fillRect(x + size * 0.34, y + size * 0.08, size * 0.32, size * 0.12);
    } else if (itemId === 'jar') {
      context.strokeStyle = PALETTE.brass;
      context.lineWidth = 3;
      roundRect(x + size * 0.24, y + size * 0.2, size * 0.52, size * 0.62, size * 0.1);
      context.stroke();
      context.fillStyle = PALETTE.muted;
      context.beginPath();
      context.arc(x + size * 0.5, y + size * 0.52, 2.5, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = PALETTE.brassDark;
      context.fillRect(x + size * 0.34, y + size * 0.08, size * 0.32, size * 0.12);
    } else if (itemId === 'wick') {
      context.strokeStyle = PALETTE.text;
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(x + size * 0.3, y + size * 0.2);
      context.quadraticCurveTo(x + size * 0.55, y + size * 0.55, x + size * 0.34, y + size * 0.82);
      context.stroke();
      context.strokeStyle = PALETTE.lampGlow;
      context.beginPath();
      context.moveTo(x + size * 0.42, y + size * 0.28);
      context.quadraticCurveTo(x + size * 0.62, y + size * 0.55, x + size * 0.46, y + size * 0.76);
      context.stroke();
    }
  }

  function drawBottomBar(state) {
    context.fillStyle = 'rgba(16, 20, 31, 0.92)';
    context.fillRect(0, BAR.y, FIELD.width, BAR.h);
    context.fillStyle = PALETTE.panelEdge;
    context.fillRect(0, BAR.y, FIELD.width, 2);

    // The dialogue line: the speaker's name in gold above the words, wrapped
    // to two lines, so every screenshot carries a line of dialogue.
    const dialogue = state.dialogue;
    text(dialogue.speaker, 24, BAR.y + 20, 13, PALETTE.accent, 'left', UI_FONT);
    context.font = `16px ${FONT}`;
    const lines = wrapText(context, dialogue.text, 800);
    context.fillStyle = PALETTE.text;
    context.textAlign = 'left';
    context.textBaseline = 'alphabetic';
    for (let i = 0; i < Math.min(lines.length, 2); i += 1) {
      context.fillText(lines[i], 24, BAR.y + 42 + i * 20);
    }

    // The inventory strip: the two objects Mira carries, more as she finds
    // them; the selected one is lifted in gold. Its name shows beside Pack.
    const slots = state.inventory;
    const stripX = FIELD.width - 24 - slots.length * (SLOT + 10);
    const selected = slots.find((item) => item.id === state.selected);
    text(selected ? `Pack — ${selected.name}` : 'Pack', stripX - 12, BAR.y + 36, 13, selected ? PALETTE.accent : PALETTE.muted, 'right', UI_FONT);
    for (let i = 0; i < slots.length; i += 1) {
      const sx = stripX + i * (SLOT + 10);
      const sy = BAR.y + 11;
      const isSelected = state.selected === slots[i].id;
      context.fillStyle = isSelected ? '#2a2f3a' : '#1c2130';
      roundRect(sx, sy, SLOT, SLOT, 8);
      context.fill();
      context.strokeStyle = isSelected ? PALETTE.accent : PALETTE.panelEdge;
      context.lineWidth = isSelected ? 3 : 1.5;
      roundRect(sx, sy, SLOT, SLOT, 8);
      context.stroke();
      drawItemIcon(slots[i].id, sx, sy, SLOT);
    }
  }

  function drawHud(state, screen, muted) {
    if (screen === SCREEN_TITLE) return;
    const goal = state.flags.lanternLit
      ? 'The light is home — the boats are coming in'
      : 'Light the lamp before the boats come in';
    text(goal, 24, 34, 15, PALETTE.text, 'left', UI_FONT);
    text(muted ? 'M — sound off' : 'M — sound on · P — pause', FIELD.width - 24, 34, 13, PALETTE.muted, 'right', UI_FONT);
  }

  function drawPanel(title, lines, prompt) {
    const width = 640;
    const height = 120 + lines.length * 30;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = 'rgba(16, 20, 31, 0.94)';
    roundRect(x, y, width, height, 14);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    roundRect(x, y, width, height, 14);
    context.stroke();
    text(title, FIELD.width / 2, y + 62, 40, PALETTE.text, 'center', FONT);
    for (let i = 0; i < lines.length; i += 1) {
      text(lines[i], FIELD.width / 2, y + 104 + i * 30, 18, PALETTE.muted, 'center', FONT);
    }
    text(prompt, FIELD.width / 2, y + height - 26, 17, PALETTE.accent, 'center', UI_FONT);
  }

  function drawTitleBanner() {
    const width = 720;
    const x = (FIELD.width - width) / 2;
    const y = 18;
    context.fillStyle = 'rgba(16, 20, 31, 0.88)';
    roundRect(x, y, width, 108, 14);
    context.fill();
    context.strokeStyle = PALETTE.accent;
    context.lineWidth = 2;
    roundRect(x, y, width, 108, 14);
    context.stroke();
    text('MIRA AND THE LAST LANTERN', FIELD.width / 2, y + 44, 30, PALETTE.text, 'center', FONT);
    text('A point-and-click tale of one small light', FIELD.width / 2, y + 74, 16, PALETTE.muted, 'center', FONT);
    text('Click anywhere to begin · Tab to look around', FIELD.width / 2, y + 100, 14, PALETTE.accent, 'center', UI_FONT);
  }

  function drawCursorLabel(state) {
    if (!state.cursorLabel) return;
    const label = state.cursorLabel;
    context.font = `14px ${UI_FONT}`;
    const w = context.measureText(label).width + 22;
    let x = Math.min(state.cursorPos.x + 18, FIELD.width - w - 8);
    let y = Math.max(state.cursorPos.y - 34, 8);
    context.fillStyle = 'rgba(16, 20, 31, 0.92)';
    roundRect(x, y, w, 26, 8);
    context.fill();
    context.strokeStyle = PALETTE.accent;
    context.lineWidth = 1.5;
    roundRect(x, y, w, 26, 8);
    context.stroke();
    text(label, x + 11, y + 18, 14, PALETTE.text, 'left', UI_FONT);
  }

  /** Paint one frame: the island, then the HUD, the bar, and any panel. */
  function draw(state, screen, best, muted) {
    const dawn = state.flags.lanternLit;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawSky(state, dawn);
    drawSea(state, dawn);
    drawIsland(state);
    drawCottage(state);
    drawChest(state);
    drawTelescope(state);
    drawCat(state);
    drawTower(state, dawn);
    drawMira(state);
    drawFireflies(state);
    drawHotspotHints(state, screen);
    drawHud(state, screen, muted);
    drawBottomBar(state);
    if (screen === SCREEN_TITLE) drawTitleBanner();
    else if (screen === SCREEN_PAUSED) drawPanel('Paused', ['The boats will wait for you.'], 'Press P to carry on');
    else if (screen === SCREEN_OVER) {
      const seconds = Math.max(1, Math.round(state.winAt));
      drawPanel('The light is home.', [`Mira lit the lamp in ${seconds} seconds.`, 'Three boats turn for the harbour, following her beam.'], 'Press R to play again');
    }
    drawCursorLabel(state);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, resize };
}
