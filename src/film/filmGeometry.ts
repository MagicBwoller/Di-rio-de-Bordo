import * as THREE from 'three';
import {
  CrossSection,
  FILM_HEIGHT,
  FRAME_PITCH,
  VISIBLE_SLOTS,
  evaluateApertureVertex,
  evaluateRibbonCrossSection,
  isInsideAperture,
  lerp,
  wrapProjectIndex,
} from './filmMath';
import { ATLAS_GRID } from './filmTextures';

const SLOT_COLS = 22; // horizontal segments per frame (11 * 22 = 242 smooth curve segments!)
const SLOT_ROWS = 7; // vertical segments across film height
const VERTS_PER_SLOT = (SLOT_COLS + 1) * (SLOT_ROWS + 1);
const TRIS_PER_SLOT = SLOT_COLS * SLOT_ROWS * 2;
const HALF_SLOTS = Math.floor(VISIBLE_SLOTS / 2); // 5 -> renders [-5 .. +5]

export interface FilmRaycastHit {
  slot: number;
  projectIndex: number;
  uSlot: number;
  vSlot: number;
}

/**
 * Continuous, densely subdivided 3D analog film ribbon mesh spanning VISIBLE_SLOTS frames.
 * All frames, sprocket tracks, technical inscriptions, and empty #B8B8B8 apertures deform
 * together on the exact same parametric 3D surface with zero per-frame allocations.
 */
export class FilmRibbonMesh {
  public readonly geometry: THREE.BufferGeometry;
  public readonly mesh: THREE.Mesh;

  private readonly positions: Float32Array;
  private readonly normals: Float32Array;
  private readonly uvs: Float32Array;
  private readonly slotMeta: Float32Array;
  private readonly posAttr: THREE.BufferAttribute;
  private readonly normAttr: THREE.BufferAttribute;
  private readonly uvAttr: THREE.BufferAttribute;
  private readonly metaAttr: THREE.BufferAttribute;

  private currentBaseSlot = Number.NaN;
  // Pre-allocated column cache to avoid redundant centerline evaluations
  private readonly colSections: CrossSection[] = [];

  constructor(material: THREE.Material) {
    const totalVerts = VISIBLE_SLOTS * VERTS_PER_SLOT;
    const totalIndices = VISIBLE_SLOTS * TRIS_PER_SLOT * 3;

    this.positions = new Float32Array(totalVerts * 3);
    this.normals = new Float32Array(totalVerts * 3);
    this.uvs = new Float32Array(totalVerts * 2);
    this.slotMeta = new Float32Array(totalVerts * 3);

    const indices = new Uint32Array(totalIndices);
    let idxPtr = 0;

    for (let sIdx = 0; sIdx < VISIBLE_SLOTS; sIdx++) {
      const vBase = sIdx * VERTS_PER_SLOT;
      for (let r = 0; r < SLOT_ROWS; r++) {
        for (let c = 0; c < SLOT_COLS; c++) {
          const i0 = vBase + r * (SLOT_COLS + 1) + c;
          const i1 = i0 + 1;
          const i2 = i0 + (SLOT_COLS + 1);
          const i3 = i2 + 1;
          indices[idxPtr++] = i0;
          indices[idxPtr++] = i1;
          indices[idxPtr++] = i2;
          indices[idxPtr++] = i1;
          indices[idxPtr++] = i3;
          indices[idxPtr++] = i2;
        }
      }
    }

    this.geometry = new THREE.BufferGeometry();
    this.posAttr = new THREE.BufferAttribute(this.positions, 3);
    this.posAttr.setUsage(THREE.DynamicDrawUsage);
    this.normAttr = new THREE.BufferAttribute(this.normals, 3);
    this.normAttr.setUsage(THREE.DynamicDrawUsage);
    this.uvAttr = new THREE.BufferAttribute(this.uvs, 2);
    this.uvAttr.setUsage(THREE.DynamicDrawUsage);
    this.metaAttr = new THREE.BufferAttribute(this.slotMeta, 3);
    this.metaAttr.setUsage(THREE.DynamicDrawUsage);

    this.geometry.setAttribute('position', this.posAttr);
    this.geometry.setAttribute('normal', this.normAttr);
    this.geometry.setAttribute('uv', this.uvAttr);
    this.geometry.setAttribute('aSlotMeta', this.metaAttr);
    this.geometry.setIndex(new THREE.BufferAttribute(indices, 1));

    this.mesh = new THREE.Mesh(this.geometry, material);
    this.mesh.frustumCulled = false; // Continuously deforming ribbon spanning viewport
    this.mesh.renderOrder = 1;

    // Pre-allocate column cache slots
    for (let c = 0; c <= SLOT_COLS; c++) {
      this.colSections.push({
        center: { x: 0, y: 0, z: 0 },
        tangent: { x: 1, y: 0, z: 0 },
        up: { x: 0, y: 1, z: 0 },
        normal: { x: 0, y: 0, z: 1 },
        roll: 0,
      });
    }
  }

  /**
   * Updates all vertex positions, surface normals, and infinite-looping slot UVs in-place.
   */
  public update(
    scrollPos: number,
    velocity: number,
    time: number,
    responsiveScale = 1,
  ): void {
    const baseSlot = Math.round(scrollPos);
    const uvNeedsRefresh = baseSlot !== this.currentBaseSlot;
    if (uvNeedsRefresh) {
      this.currentBaseSlot = baseSlot;
    }

    const cellInv = 1 / ATLAS_GRID;
    // Slight inset (0.6 texels) avoids mipmap bleed across adjacent 4x4 atlas cells
    const pad = 0.0006;

    for (let sIdx = 0; sIdx < VISIBLE_SLOTS; sIdx++) {
      const slot = baseSlot + (sIdx - HALF_SLOTS);
      const slotCenterS = (slot - scrollPos) * FRAME_PITCH;
      const vBase = sIdx * VERTS_PER_SLOT;

      // Evaluate cross-sections once per column for this slot
      for (let c = 0; c <= SLOT_COLS; c++) {
        const uLocal = c / SLOT_COLS;
        const s = slotCenterS + (uLocal - 0.5) * FRAME_PITCH;
        this.colSections[c] = evaluateRibbonCrossSection(
          s,
          scrollPos,
          velocity,
          time,
          responsiveScale,
        );
      }

      // Write positions and normals for all vertical rows
      for (let r = 0; r <= SLOT_ROWS; r++) {
        const vLocal = r / SLOT_ROWS; // 0 = bottom, 1 = top
        const vOffset = (vLocal - 0.5) * FILM_HEIGHT * responsiveScale;
        const rowOffset = vBase + r * (SLOT_COLS + 1);

        for (let c = 0; c <= SLOT_COLS; c++) {
          const vIdx = rowOffset + c;
          const cs = this.colSections[c];
          const p3 = vIdx * 3;

          this.positions[p3] = cs.center.x + cs.up.x * vOffset;
          this.positions[p3 + 1] = cs.center.y + cs.up.y * vOffset;
          this.positions[p3 + 2] = cs.center.z + cs.up.z * vOffset;

          this.normals[p3] = cs.normal.x;
          this.normals[p3 + 1] = cs.normal.y;
          this.normals[p3 + 2] = cs.normal.z;
        }
      }

      // Refresh UVs and slot metadata only when the integer baseSlot shifts
      if (uvNeedsRefresh) {
        const projIdx = wrapProjectIndex(slot);
        const atlasCol = projIdx % ATLAS_GRID;
        const atlasRow = Math.floor(projIdx / ATLAS_GRID);

        // Three.js CanvasTexture flipY = true: canvas row 0 is at V = [1 - cellInv, 1]
        const uMin = atlasCol * cellInv + pad;
        const uMax = (atlasCol + 1) * cellInv - pad;
        const vMax = 1 - atlasRow * cellInv - pad;
        const vMin = 1 - (atlasRow + 1) * cellInv + pad;

        for (let r = 0; r <= SLOT_ROWS; r++) {
          const vLocal = r / SLOT_ROWS;
          const vAtlas = lerp(vMin, vMax, vLocal);
          const rowOffset = vBase + r * (SLOT_COLS + 1);

          for (let c = 0; c <= SLOT_COLS; c++) {
            const uLocal = c / SLOT_COLS;
            const vIdx = rowOffset + c;
            const p2 = vIdx * 2;
            const p3 = vIdx * 3;

            this.uvs[p2] = lerp(uMin, uMax, uLocal);
            this.uvs[p2 + 1] = vAtlas;

            this.slotMeta[p3] = slot;
            this.slotMeta[p3 + 1] = uLocal;
            this.slotMeta[p3 + 2] = vLocal;
          }
        }
      }
    }

    this.posAttr.needsUpdate = true;
    this.normAttr.needsUpdate = true;
    if (uvNeedsRefresh) {
      this.uvAttr.needsUpdate = true;
      this.metaAttr.needsUpdate = true;
    }

    // Keep bounding sphere valid for accurate Three.js raycasting
    this.geometry.computeBoundingSphere();
  }

  /**
   * Resolves a Three.js Raycaster intersection on the deformed 3D film strip
   * into the exact selectable photographic frame slot (ignoring sprocket margins).
   */
  public resolveHit(intersection: THREE.Intersection): FilmRaycastHit | null {
    if (intersection.faceIndex === undefined || intersection.faceIndex === null) {
      return null;
    }
    const face = intersection.face;
    if (!face) return null;

    // All three vertices of any triangle belong to the exact same slot
    const slot = Math.round(this.slotMeta[face.a * 3]);
    const uv = intersection.uv;
    if (!uv) return null;

    const projIdx = wrapProjectIndex(slot);
    const atlasCol = projIdx % ATLAS_GRID;
    const atlasRow = Math.floor(projIdx / ATLAS_GRID);
    const cellInv = 1 / ATLAS_GRID;
    const uMin = atlasCol * cellInv;
    const vMin = 1 - (atlasRow + 1) * cellInv;

    const uSlot = (uv.x - uMin) / cellInv;
    const vSlot = (uv.y - vMin) / cellInv;

    if (!isInsideAperture(uSlot, vSlot)) {
      return null;
    }

    return {
      slot,
      projectIndex: projIdx,
      uSlot,
      vSlot,
    };
  }

  public dispose(): void {
    this.geometry.dispose();
  }
}

const DETACHED_COLS = 24;
const DETACHED_ROWS = 16;

export interface ScreenTargetRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Shared-element 3D morphing mesh representing the selected photographic plate.
 * Seamlessly transforms vertex-by-vertex between the exact curved 3D film aperture
 * and the flat centered 3:2 plate on the dark Project Page (both opening and closing).
 */
export class DetachedFrameMesh {
  public readonly geometry: THREE.BufferGeometry;
  public readonly mesh: THREE.Mesh;

  private readonly positions: Float32Array;
  private readonly normals: Float32Array;
  private readonly posAttr: THREE.BufferAttribute;
  private readonly normAttr: THREE.BufferAttribute;

  // Captured snapshot of the frame's curved 3D vertices at the moment of extraction
  private readonly capturedPositions: Float32Array;
  private readonly capturedNormals: Float32Array;

  constructor(material: THREE.Material) {
    this.geometry = new THREE.PlaneGeometry(1, 1, DETACHED_COLS, DETACHED_ROWS);
    this.posAttr = this.geometry.getAttribute('position') as THREE.BufferAttribute;
    this.normAttr = this.geometry.getAttribute('normal') as THREE.BufferAttribute;
    this.posAttr.setUsage(THREE.DynamicDrawUsage);
    this.normAttr.setUsage(THREE.DynamicDrawUsage);

    this.positions = this.posAttr.array as Float32Array;
    this.normals = this.normAttr.array as Float32Array;
    this.capturedPositions = new Float32Array(this.positions.length);
    this.capturedNormals = new Float32Array(this.normals.length);

    this.mesh = new THREE.Mesh(this.geometry, material);
    this.mesh.visible = false;
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 10;
  }

  /**
   * Captures the exact deformed 3D vertices of a frame slot at extraction time.
   */
  public captureFromFilmSlot(
    slot: number,
    scrollPos: number,
    velocity: number,
    time: number,
    responsiveScale: number,
  ): void {
    let idx = 0;
    // PlaneGeometry builds vertices row-by-row from top (v=1) to bottom (v=0), left (u=0) to right (u=1)
    for (let r = 0; r <= DETACHED_ROWS; r++) {
      const vAper = 1 - r / DETACHED_ROWS;
      for (let c = 0; c <= DETACHED_COLS; c++) {
        const uAper = c / DETACHED_COLS;
        const pt = evaluateApertureVertex(
          slot,
          uAper,
          vAper,
          scrollPos,
          velocity,
          time,
          responsiveScale,
        );
        const p3 = idx * 3;
        this.capturedPositions[p3] = pt.position.x;
        this.capturedPositions[p3 + 1] = pt.position.y;
        this.capturedPositions[p3 + 2] = pt.position.z;

        this.capturedNormals[p3] = pt.normal.x;
        this.capturedNormals[p3 + 1] = pt.normal.y;
        this.capturedNormals[p3 + 2] = pt.normal.z;
        idx++;
      }
    }
  }

  /**
   * Morphs every vertex smoothly between curved film geometry and flat target screen rectangle.
   * - `progress`: 0 = curved in film slot, 1 = flat centered 3:2 target plate
   * - `useLiveFilmTarget`: true during CLOSING so the returning plate merges precisely with live film curvature
   */
  public updateMorph(params: {
    progress: number;
    lift: number;
    targetRect: ScreenTargetRect;
    viewportW: number;
    viewportH: number;
    camera: THREE.PerspectiveCamera;
    liveFilmParams?: {
      slot: number;
      scrollPos: number;
      velocity: number;
      time: number;
      responsiveScale: number;
    };
  }): void {
    const {
      progress,
      lift,
      targetRect,
      viewportW,
      viewportH,
      camera,
      liveFilmParams,
    } = params;

    // Exact world-space target rectangle on front-facing plane zTarget
    const zTarget = camera.position.z - 4.4;
    const dist = camera.position.z - zTarget;
    const visH = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
    const visW = visH * camera.aspect;

    const xLeft = (targetRect.left / viewportW - 0.5) * visW + camera.position.x;
    const xRight =
      ((targetRect.left + targetRect.width) / viewportW - 0.5) * visW + camera.position.x;
    const yTop = (0.5 - targetRect.top / viewportH) * visH + camera.position.y;
    const yBottom =
      (0.5 - (targetRect.top + targetRect.height) / viewportH) * visH + camera.position.y;

    let idx = 0;
    for (let r = 0; r <= DETACHED_ROWS; r++) {
      const vAper = 1 - r / DETACHED_ROWS;
      const ty = lerp(yBottom, yTop, vAper);

      for (let c = 0; c <= DETACHED_COLS; c++) {
        const uAper = c / DETACHED_COLS;
        const tx = lerp(xLeft, xRight, uAper);
        const p3 = idx * 3;

        let sx: number;
        let sy: number;
        let sz: number;
        let snx: number;
        let sny: number;
        let snz: number;

        if (liveFilmParams) {
          const pt = evaluateApertureVertex(
            liveFilmParams.slot,
            uAper,
            vAper,
            liveFilmParams.scrollPos,
            liveFilmParams.velocity,
            liveFilmParams.time,
            liveFilmParams.responsiveScale,
          );
          sx = pt.position.x;
          sy = pt.position.y;
          sz = pt.position.z;
          snx = pt.normal.x;
          sny = pt.normal.y;
          snz = pt.normal.z;
        } else {
          sx = this.capturedPositions[p3];
          sy = this.capturedPositions[p3 + 1];
          sz = this.capturedPositions[p3 + 2];
          snx = this.capturedNormals[p3];
          sny = this.capturedNormals[p3 + 1];
          snz = this.capturedNormals[p3 + 2];
        }

        // Physical detachment lift along local normal during extraction/reinsertion
        const bx = sx + snx * lift;
        const by = sy + sny * lift;
        const bz = sz + snz * lift;

        this.positions[p3] = lerp(bx, tx, progress);
        this.positions[p3 + 1] = lerp(by, ty, progress);
        this.positions[p3 + 2] = lerp(bz, zTarget, progress);

        // Smooth normal interpolation toward front-facing (0, 0, 1)
        const nx = lerp(snx, 0, progress);
        const ny = lerp(sny, 0, progress);
        const nz = lerp(snz, 1, progress);
        const nLen = Math.hypot(nx, ny, nz) || 1;
        this.normals[p3] = nx / nLen;
        this.normals[p3 + 1] = ny / nLen;
        this.normals[p3 + 2] = nz / nLen;

        idx++;
      }
    }

    this.posAttr.needsUpdate = true;
    this.normAttr.needsUpdate = true;
  }

  public dispose(): void {
    this.geometry.dispose();
  }
}
