import * as THREE from 'three';
import { PROJECTS } from '../data/projectData';
import {
  APERTURE_U_MAX,
  APERTURE_U_MIN,
  APERTURE_V_MAX,
  APERTURE_V_MIN,
} from './filmMath';

export interface FilmAtlasTextures {
  colorMap: THREE.CanvasTexture;
  alphaMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  clearcoatMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  numberAtlasMap: THREE.CanvasTexture;
  dispose: () => void;
}

export const ATLAS_GRID = 4; // 4x4 grid = 16 slots (we use 0..12 for the 13 projects)
const CELL_SIZE = 512;
const ATLAS_SIZE = ATLAS_GRID * CELL_SIZE; // 2048x2048

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawTriangleRight(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
) {
  ctx.beginPath();
  ctx.moveTo(x, y - size * 0.52);
  ctx.lineTo(x + size * 0.86, y);
  ctx.lineTo(x, y + size * 0.52);
  ctx.closePath();
  ctx.fill();
}

function drawTriangleUp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
) {
  ctx.beginPath();
  ctx.moveTo(x, y - size * 0.55);
  ctx.lineTo(x + size * 0.55, y + size * 0.42);
  ctx.lineTo(x - size * 0.55, y + size * 0.42);
  ctx.closePath();
  ctx.fill();
}

/**
 * Deterministic PRNG for organic, zero-flicker analog film grain in procedural textures.
 */
function seededNoise(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates procedural 2048x2048 4x4 atlas textures for all 13 unique 35mm HOLMCHROME frames:
 * - Color map (dark charcoal celluloid, crisp white technical inscriptions, empty #B8B8B8 3:2 frames)
 * - Alpha map (real transparent rounded-rectangle sprocket cutouts along top & bottom edges)
 * - Roughness map (satin-gloss acetate border vs matte neutral-gray emulsion aperture)
 * - Fine film grain bump map
 */
export function createFilmAtlasTextures(maxAnisotropy: number): FilmAtlasTextures {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = ATLAS_SIZE;
  colorCanvas.height = ATLAS_SIZE;
  const cCtx = colorCanvas.getContext('2d')!;

  const alphaCanvas = document.createElement('canvas');
  alphaCanvas.width = ATLAS_SIZE;
  alphaCanvas.height = ATLAS_SIZE;
  const aCtx = alphaCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = ATLAS_SIZE;
  roughCanvas.height = ATLAS_SIZE;
  const rCtx = roughCanvas.getContext('2d')!;

  // Clearcoat map: white (satin sheen) on dark 35mm acetate border, black (0.0 matte) inside 3:2 apertures
  const clearcoatCanvas = document.createElement('canvas');
  clearcoatCanvas.width = ATLAS_SIZE;
  clearcoatCanvas.height = ATLAS_SIZE;
  const ccCtx = clearcoatCanvas.getContext('2d')!;

  // Number glyph mask atlas: 4x4 grid of 512x512 cells, white bold numbers on black
  const numberCanvas = document.createElement('canvas');
  numberCanvas.width = ATLAS_SIZE;
  numberCanvas.height = ATLAS_SIZE;
  const nCtx = numberCanvas.getContext('2d')!;

  // Initialize base fills
  cCtx.fillStyle = '#141416';
  cCtx.fillRect(0, 0, ATLAS_SIZE, ATLAS_SIZE);

  // Alpha: opaque white everywhere except sprocket cutouts
  aCtx.fillStyle = '#FFFFFF';
  aCtx.fillRect(0, 0, ATLAS_SIZE, ATLAS_SIZE);

  // Roughness: matte dark celluloid border ~0.88 (224/255) — zero plastic or glossy reflections
  rCtx.fillStyle = 'rgb(224, 224, 224)';
  rCtx.fillRect(0, 0, ATLAS_SIZE, ATLAS_SIZE);

  // Clearcoat: 0.0 everywhere (strictly non-glossy, non-metallic matte aesthetic)
  ccCtx.fillStyle = '#000000';
  ccCtx.fillRect(0, 0, ATLAS_SIZE, ATLAS_SIZE);

  // Number glyph mask background: 0.0 (matte pigment background)
  nCtx.fillStyle = '#000000';
  nCtx.fillRect(0, 0, ATLAS_SIZE, ATLAS_SIZE);

  const rand = seededNoise(35400);

  // Pre-build a subtle celluloid film grain tile (128x128) for acetate rebates
  const grainTile = document.createElement('canvas');
  grainTile.width = 128;
  grainTile.height = 128;
  const gCtx = grainTile.getContext('2d')!;
  const gImg = gCtx.createImageData(128, 128);
  for (let i = 0; i < gImg.data.length; i += 4) {
    const v = 18 + Math.floor(rand() * 14);
    gImg.data[i] = v;
    gImg.data[i + 1] = v;
    gImg.data[i + 2] = v + 1;
    gImg.data[i + 3] = 48;
  }
  gCtx.putImageData(gImg, 0, 0);
  const grainPattern = cCtx.createPattern(grainTile, 'repeat');

  for (let i = 0; i < PROJECTS.length; i++) {
    const proj = PROJECTS[i];
    const col = i % ATLAS_GRID;
    const row = Math.floor(i / ATLAS_GRID);
    const ox = col * CELL_SIZE;
    const oy = row * CELL_SIZE;

    // 1. Dark charcoal / black film celluloid substrate
    cCtx.fillStyle = '#141416';
    cCtx.fillRect(ox, oy, CELL_SIZE, CELL_SIZE);

    if (grainPattern) {
      cCtx.save();
      cCtx.translate(ox, oy);
      cCtx.fillStyle = grainPattern;
      cCtx.fillRect(0, 0, CELL_SIZE, CELL_SIZE);
      cCtx.restore();
    }

    // Subtle film edge density banding along top & bottom perforation tracks
    cCtx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    cCtx.fillRect(ox, oy, CELL_SIZE, CELL_SIZE * 0.105);
    cCtx.fillRect(ox, oy + CELL_SIZE * 0.895, CELL_SIZE, CELL_SIZE * 0.105);

    // 2. Thin black inter-frame separators along left & right edges
    const sepW = CELL_SIZE * APERTURE_U_MIN;
    cCtx.fillStyle = '#0B0B0D';
    cCtx.fillRect(ox, oy, sepW, CELL_SIZE);
    cCtx.fillRect(ox + CELL_SIZE - sepW, oy, sepW, CELL_SIZE);

    // 3. Real 35mm sprocket holes (8 rounded-rectangle perforations top & bottom per frame)
    const sprocketCount = 8;
    const pitchX = CELL_SIZE / sprocketCount;
    const holeW = pitchX * 0.56;
    const holeH = CELL_SIZE * 0.068;
    const holeRadius = 5.5;
    const topHoleY = oy + CELL_SIZE * 0.024;
    const botHoleY = oy + CELL_SIZE * (1 - 0.024) - holeH;

    for (let s = 0; s < sprocketCount; s++) {
      const hx = ox + s * pitchX + (pitchX - holeW) * 0.5;

      // Subtle dark recessed bevel rim on celluloid around sprocket cutouts
      cCtx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      cCtx.lineWidth = 1.5;
      drawRoundedRect(cCtx, hx - 1, topHoleY - 1, holeW + 2, holeH + 2, holeRadius + 1);
      cCtx.stroke();
      drawRoundedRect(cCtx, hx - 1, botHoleY - 1, holeW + 2, holeH + 2, holeRadius + 1);
      cCtx.stroke();

      // Cut actual transparent hole in Alpha Map
      aCtx.fillStyle = '#000000';
      drawRoundedRect(aCtx, hx, topHoleY, holeW, holeH, holeRadius);
      aCtx.fill();
      drawRoundedRect(aCtx, hx, botHoleY, holeW, holeH, holeRadius);
      aCtx.fill();

      // Darken inside hole on color map to eliminate fringe bleeding
      cCtx.fillStyle = '#0A0A0B';
      drawRoundedRect(cCtx, hx, topHoleY, holeW, holeH, holeRadius);
      cCtx.fill();
      drawRoundedRect(cCtx, hx, botHoleY, holeW, holeH, holeRadius);
      cCtx.fill();
    }

    // 4. Crisp small white technical inscriptions along top & bottom film rebates
    // Note: Canvas Y=0 is top edge (V=1 in Three.js), Canvas Y=CELL_SIZE is bottom edge (V=0).
    const topTextY = oy + CELL_SIZE * 0.132;
    const botTextY = oy + CELL_SIZE * 0.874;

    cCtx.save();
    cCtx.fillStyle = 'rgba(236, 236, 232, 0.88)';
    cCtx.font = '600 13px "IBM Plex Mono", ui-monospace, monospace';
    cCtx.textBaseline = 'middle';

    // Top rebate: EM PROCESSO 400    ▶    IPAM-26    1A
    cCtx.textAlign = 'left';
    cCtx.fillText('EM PROCESSO 400', ox + CELL_SIZE * 0.045, topTextY);

    drawTriangleRight(cCtx, ox + CELL_SIZE * 0.425, topTextY, 8.5);

    cCtx.textAlign = 'center';
    cCtx.fillText('IPAM-26', ox + CELL_SIZE * 0.58, topTextY);

    cCtx.textAlign = 'right';
    cCtx.fillText(proj.secondaryCode, ox + CELL_SIZE * 0.955, topTextY);

    // Bottom rebate: ▲ 01      35MM  DIÁRIO DE BORDO      ▶ 01
    drawTriangleUp(cCtx, ox + CELL_SIZE * 0.055, botTextY, 8);
    cCtx.textAlign = 'left';
    cCtx.fillText(proj.code, ox + CELL_SIZE * 0.082, botTextY);

    cCtx.fillStyle = 'rgba(220, 220, 215, 0.62)';
    cCtx.font = '500 11.5px "IBM Plex Mono", ui-monospace, monospace';
    cCtx.textAlign = 'center';
    cCtx.fillText('35MM  DIÁRIO DE BORDO', ox + CELL_SIZE * 0.50, botTextY);

    cCtx.fillStyle = 'rgba(236, 236, 232, 0.88)';
    cCtx.font = '600 13px "IBM Plex Mono", ui-monospace, monospace';
    drawTriangleRight(cCtx, ox + CELL_SIZE * 0.845, botTextY, 8);
    cCtx.textAlign = 'right';
    cCtx.fillText(proj.code, ox + CELL_SIZE * 0.955, botTextY);

    // Subtle film edge registration notches
    cCtx.fillStyle = 'rgba(236, 236, 232, 0.42)';
    cCtx.fillRect(ox + CELL_SIZE * 0.34, topTextY - 1, 14, 1.5);
    cCtx.fillRect(ox + CELL_SIZE * 0.72, topTextY - 1, 10, 1.5);
    cCtx.restore();

    // 5. Inner 3:2 Matte Pigment Aperture (color & bold centered number driven live by shader)
    // Canvas top corresponds to V=1, so V_MAX is top edge of aperture in canvas Y:
    const aperX = ox + CELL_SIZE * APERTURE_U_MIN;
    const aperW = CELL_SIZE * (APERTURE_U_MAX - APERTURE_U_MIN);
    const aperY = oy + CELL_SIZE * (1 - APERTURE_V_MAX);
    const aperH = CELL_SIZE * (APERTURE_V_MAX - APERTURE_V_MIN);

    // Hairline dark gate inset
    cCtx.fillStyle = '#09090B';
    cCtx.fillRect(aperX - 2, aperY - 2, aperW + 4, aperH + 4);

    // Neutral base inside aperture (overridden in fragment shader by live matte color + number mask)
    cCtx.fillStyle = '#808080';
    cCtx.fillRect(aperX, aperY, aperW, aperH);

    // Velvety matte pigment roughness (~0.96 => 245/255) & zero clearcoat inside aperture
    rCtx.fillStyle = 'rgb(245, 245, 245)';
    rCtx.fillRect(aperX, aperY, aperW, aperH);

    ccCtx.fillStyle = '#000000';
    ccCtx.fillRect(aperX, aperY, aperW, aperH);

    // 6. Centered Bold Number Glyph Mask (01..13) in 4x4 atlas
    // Pre-scale X by 2/3 to cancel the 3:2 physical aperture ratio so rendered numerals have 1:1 proportions
    nCtx.save();
    nCtx.beginPath();
    nCtx.rect(ox, oy, CELL_SIZE, CELL_SIZE);
    nCtx.clip();
    nCtx.translate(ox + CELL_SIZE * 0.5, oy + CELL_SIZE * 0.5);
    nCtx.scale(2 / 3, 1);
    nCtx.fillStyle = '#FFFFFF';
    nCtx.font = '700 344px "Helvetica Neue", Helvetica, "Archivo", Arial, sans-serif';
    nCtx.textAlign = 'center';
    nCtx.textBaseline = 'alphabetic';
    const glyphMetrics = nCtx.measureText(proj.code);
    const ascent = glyphMetrics.actualBoundingBoxAscent || 246;
    const descent = glyphMetrics.actualBoundingBoxDescent || 0;
    const opticalY = (ascent - descent) * 0.5;
    nCtx.fillText(proj.code, 0, opticalY);
    nCtx.restore();
  }

  // Fine analog film grain bump texture (tileable 256x256)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext('2d')!;
  const bImg = bCtx.createImageData(256, 256);
  for (let i = 0; i < bImg.data.length; i += 4) {
    const v = 114 + Math.floor(rand() * 28);
    bImg.data[i] = v;
    bImg.data[i + 1] = v;
    bImg.data[i + 2] = v;
    bImg.data[i + 3] = 255;
  }
  bCtx.putImageData(bImg, 0, 0);

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = maxAnisotropy;
  colorMap.minFilter = THREE.LinearMipmapLinearFilter;
  colorMap.magFilter = THREE.LinearFilter;
  colorMap.needsUpdate = true;

  const alphaMap = new THREE.CanvasTexture(alphaCanvas);
  alphaMap.colorSpace = THREE.NoColorSpace;
  alphaMap.anisotropy = maxAnisotropy;
  alphaMap.minFilter = THREE.LinearMipmapLinearFilter;
  alphaMap.magFilter = THREE.LinearFilter;
  alphaMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.anisotropy = maxAnisotropy;
  roughnessMap.needsUpdate = true;

  const clearcoatMap = new THREE.CanvasTexture(clearcoatCanvas);
  clearcoatMap.colorSpace = THREE.NoColorSpace;
  clearcoatMap.anisotropy = maxAnisotropy;
  clearcoatMap.needsUpdate = true;

  const numberAtlasMap = new THREE.CanvasTexture(numberCanvas);
  numberAtlasMap.colorSpace = THREE.NoColorSpace;
  numberAtlasMap.anisotropy = maxAnisotropy;
  numberAtlasMap.minFilter = THREE.LinearMipmapLinearFilter;
  numberAtlasMap.magFilter = THREE.LinearFilter;
  numberAtlasMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(6, 2);
  bumpMap.needsUpdate = true;

  return {
    colorMap,
    alphaMap,
    roughnessMap,
    clearcoatMap,
    bumpMap,
    numberAtlasMap,
    dispose: () => {
      colorMap.dispose();
      alphaMap.dispose();
      roughnessMap.dispose();
      clearcoatMap.dispose();
      bumpMap.dispose();
      numberAtlasMap.dispose();
    },
  };
}
