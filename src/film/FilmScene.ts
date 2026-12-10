import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import gsap from 'gsap';
import {
  AppInteractionState,
  InteractionMachineState,
  PROJECT_COUNT,
  createInitialMachineState,
  stepFrameColorMixes,
  transitionStateReducer,
  wrapProjectIndex,
} from './filmMath';
import { PROJECTS } from '../data/projectData';
import { createFilmAtlasTextures, FilmAtlasTextures } from './filmTextures';
import {
  createDetachedFrameMaterial,
  createFilmStripMaterial,
  DetachedFrameUniforms,
  FilmStripUniforms,
} from './filmMaterial';
import {
  DetachedFrameMesh,
  FilmRibbonMesh,
  ScreenTargetRect,
} from './filmGeometry';
import { ScrollController } from './scrollController';

const BG_LIGHT = new THREE.Color('#F3F3F3');
const BG_DARK = new THREE.Color('#0B0B0B');

export interface HoverInfo {
  slot: number;
  projectIndex: number;
}

export interface FilmSceneCallbacks {
  onActiveProjectChange: (projectIndex: number) => void;
  onHoverChange: (hover: HoverInfo | null) => void;
  onPhaseChange: (
    phase: AppInteractionState,
    projectIndex: number,
    selectedSlot: number | null,
  ) => void;
  onTransitionProgress: (bgDarkness: number) => void;
  onScrollVelocity?: (absVelocity: number) => void;
  getProjectHeroRect: () => ScreenTargetRect;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Computes the canonical centered 3:2 project plate rectangle matching the ProjectView layout
 * so the 3D shared-element transition always lands pixel-for-pixel on the DOM plate.
 */
export function computeCanonicalHeroRect(vw: number, vh: number): ScreenTargetRect {
  const isMobile = vw < 768;
  const isTablet = vw >= 768 && vw < 1100;
  const widthFraction = isMobile ? 0.88 : isTablet ? 0.64 : 0.49;
  const maxW = Math.min(vw * widthFraction, 820);
  const w = Math.max(260, maxW);
  const h = w * (2 / 3);
  const left = (vw - w) * 0.5;
  // Vertically centered slightly above optical middle on desktop, matching reference
  const top = Math.max(isMobile ? 96 : 86, (vh - h) * 0.44);
  return { left, top, width: w, height: h };
}

/**
 * Core WebGL / Three.js scene controller managing:
 * - Studio PBR lighting + RoomEnvironment
 * - Continuous curved 35mm FilmRibbonMesh
 * - DetachedFrameMesh shared-element opening & closing transitions via GSAP
 * - Accurate 3D curved-geometry raycasting for hover & click
 * - GPU 60 FPS loop & Software-WebGL afterDraw() paced loop
 */
export class FilmScene {
  private readonly container: HTMLElement;
  private readonly callbacks: FilmSceneCallbacks;
  private readonly isSoftwareGl: boolean;

  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly textures: FilmAtlasTextures;
  private readonly ribbonMaterial: THREE.MeshPhysicalMaterial;
  private readonly ribbonUniforms: FilmStripUniforms;
  private readonly ribbon: FilmRibbonMesh;

  private readonly detachedMaterial: THREE.MeshPhysicalMaterial;
  private readonly detachedUniforms: DetachedFrameUniforms;
  private readonly detachedFrame: DetachedFrameMesh;
  private readonly scrollController: ScrollController;

  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNdc = new THREE.Vector2(-99, -99);
  private readonly currentBgColor = new THREE.Color('#F3F3F3');

  // Pre-allocated matte color palette state (zero per-frame allocations)
  private readonly defaultColors: THREE.Color[] = PROJECTS.map(
    (p) => new THREE.Color(p.colors.default),
  );
  private readonly interactiveColors: THREE.Color[] = PROJECTS.map(
    (p) => new THREE.Color(p.colors.interactive),
  );
  private readonly colorMixes = new Float32Array(PROJECT_COUNT);

  private machine: InteractionMachineState = createInitialMachineState();
  private overlayBlocked = false;
  private reducedMotion = false;
  private responsiveScale = 1;
  private lastReportedProjectIndex = -1;
  private currentHover: HoverInfo | null = null;
  private lastRaycastTime = 0;

  // Smooth mouse-driven 3D camera parallax (gently enhances depth perception on HOME, returns to 0 on transitions)
  private baseCameraZ = 7.45;
  private cameraParallaxX = 0;
  private cameraParallaxY = 0;
  private targetParallaxX = 0;
  private targetParallaxY = 0;

  // Transition animation state driven by GSAP
  private activeTimeline: gsap.core.Timeline | null = null;
  private transitionValues = {
    morph: 0, // 0 = curved in film, 1 = flat centered plate
    lift: 0, // detachment pull along surface normal
    bgDarkness: 0, // 0 = #F3F3F3, 1 = #0B0B0B
    stripOpacity: 1, // 1 = visible, 0 = hidden behind project page
    stripRetreatZ: 0, // subtle depth pull-back of surrounding film during opening
    flatMix: 0, // 0 = diffused matte 3D, 1 = exact flat DOM pigment
  };
  private closingTargetRect: ScreenTargetRect | null = null;

  private frameId = 0;
  private lastTime = performance.now();
  private elapsedTime = 0;
  private disposed = false;

  constructor(container: HTMLElement, callbacks: FilmSceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    this.scene = new THREE.Scene();
    this.scene.background = this.currentBgColor;

    const vw = container.clientWidth || window.innerWidth;
    const vh = container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(38, vw / vh, 0.1, 80);
    this.updateCameraForViewport(vw, vh);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.setSize(vw, vh);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.setAttribute('data-testid', 'film-canvas');
    container.appendChild(this.renderer.domElement);

    // Subtle matte studio environment (minimal intensity so colors stay 100% matte with zero gloss)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.08);
    this.scene.environment = envTarget.texture;
    this.scene.environmentIntensity = 0.08;
    pmrem.dispose();

    // Soft museum-gallery diffused lighting rig: reveals 3D ribbon curvature purely via velvety tonal shading
    const hemiLight = new THREE.HemisphereLight(0xf9f9f7, 0x3a3a3d, 0.94);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf4, 0.78);
    keyLight.position.set(2.8, 3.6, 8.5);
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xeef2f7, 0.42);
    fillLight.position.set(-5.0, -2.0, 6.2);
    this.scene.add(fillLight);

    // Procedural 35mm film strip atlas + continuous deformable mesh
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createFilmAtlasTextures(maxAniso);
    const stripMatBundle = createFilmStripMaterial(this.textures);
    this.ribbonMaterial = stripMatBundle.material;
    this.ribbonUniforms = stripMatBundle.uniforms;
    this.ribbon = new FilmRibbonMesh(this.ribbonMaterial);
    this.scene.add(this.ribbon.mesh);

    // Detached shared-element frame mesh
    const detachedMatBundle = createDetachedFrameMaterial(this.textures);
    this.detachedMaterial = detachedMatBundle.material;
    this.detachedUniforms = detachedMatBundle.uniforms;
    this.detachedFrame = new DetachedFrameMesh(this.detachedMaterial);
    this.scene.add(this.detachedFrame.mesh);

    // Scroll & pointer controller
    this.scrollController = new ScrollController({
      element: this.renderer.domElement,
      isEnabled: () => this.machine.phase === 'HOME' && !this.overlayBlocked,
    });

    // Initialize initial active frame (FRAME 03 at scroll=2.0) in its interactive matte color
    const initialActiveIdx = wrapProjectIndex(Math.round(this.scrollController.state.current));
    this.colorMixes[initialActiveIdx] = 1;
    this.syncFrameColorUniforms();

    // Initial ribbon build & shader warm-up (skip compile on software WebGL)
    this.ribbon.update(
      this.scrollController.state.current,
      0,
      0,
      this.responsiveScale,
    );
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Report initial active frame (FRAME 03 at scroll=2.0)
    this.reportActiveProject(true);

    // Bind DOM events
    window.addEventListener('resize', this.handleResize);
    this.renderer.domElement.addEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.addEventListener('pointerleave', this.handlePointerLeave);
    this.renderer.domElement.addEventListener('click', this.handleClick);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);

    this.lastTime = performance.now();
    this.tick();
  }

  public setOverlayBlocked(blocked: boolean): void {
    this.overlayBlocked = blocked;
    if (blocked && this.currentHover) {
      this.currentHover = null;
      this.callbacks.onHoverChange(null);
    }
  }

  public setReducedMotion(enabled: boolean): void {
    this.reducedMotion = enabled;
    if (enabled) {
      this.targetParallaxX = 0;
      this.targetParallaxY = 0;
    }
  }

  public getPhase(): AppInteractionState {
    return this.machine.phase;
  }

  /**
   * Opens a project directly from the INDEX directory by scrolling smoothly to its slot
   * and executing the shared-element opening sequence.
   */
  public openProjectByIndex(projectIndex: number): void {
    if (this.machine.phase === 'OPENING') return;
    if (this.machine.phase !== 'HOME') {
      this.activeTimeline?.kill();
      this.detachedFrame.mesh.visible = false;
      this.ribbonUniforms.uHiddenSlot.value = -99999.0;
      this.ribbonMaterial.opacity = 1;
      this.ribbon.mesh.visible = true;
      this.ribbon.mesh.position.z = 0;
      this.transitionValues.bgDarkness = 0;
      this.transitionValues.stripOpacity = 1;
      this.transitionValues.stripRetreatZ = 0;
      this.transitionValues.morph = 0;
      this.transitionValues.lift = 0;
      this.machine = {
        phase: 'HOME',
        selectedSlot: null,
        selectedProjectIndex: projectIndex,
      };
    }
    const base = Math.round(this.scrollController.state.current);
    const currentWrapped = wrapProjectIndex(base);
    let delta = projectIndex - currentWrapped;
    if (delta > 6) delta -= 13;
    if (delta < -6) delta += 13;
    const targetSlot = base + delta;

    // Position the ribbon cleanly on that slot immediately and launch shared-element extraction
    this.scrollController.setTargetSlot(targetSlot, true);
    this.ribbon.update(targetSlot, 0, this.elapsedTime, this.responsiveScale);
    this.startOpenTransition(targetSlot, projectIndex);
  }

  /**
   * Keeps the underlying saved film scroll position aligned when user clicks PREV/NEXT
   * inside the Project Page, so returning via BACK TO WORKS always targets the right frame.
   */
  public syncSwitchedProject(newProjectIndex: number, slotDelta: number): void {
    this.machine = transitionStateReducer(this.machine, {
      type: 'SWITCH_PROJECT',
      projectIndex: newProjectIndex,
      slotDelta,
    });
    this.scrollController.shiftBySlots(slotDelta);
    if (this.machine.selectedSlot !== null) {
      this.ribbonUniforms.uHiddenSlot.value = this.machine.selectedSlot;
    }
    // Keep newly selected frame in its interactive matte color and others reset to default
    this.colorMixes.fill(0);
    this.colorMixes[newProjectIndex] = 1;
    this.detachedUniforms.uProjectIndex.value = newProjectIndex;
    this.syncFrameColorUniforms();

    this.ribbon.update(
      this.scrollController.state.current,
      0,
      this.elapsedTime,
      this.responsiveScale,
    );
    this.reportActiveProject(true);
  }

  /**
   * Stage 1–4 Reverse Shared-Element Closing Transition (BACK TO WORKS).
   */
  public startCloseTransition(
    currentHeroRect?: ScreenTargetRect,
    targetProjectIndexAfterClose?: number,
  ): void {
    const closingSlot = this.machine.selectedSlot;
    if (this.machine.phase !== 'PROJECT' || closingSlot === null) return;

    this.activeTimeline?.kill();
    this.machine = transitionStateReducer(this.machine, { type: 'START_CLOSE' });
    this.callbacks.onPhaseChange(
      this.machine.phase,
      this.machine.selectedProjectIndex,
      closingSlot,
    );

    const vw = this.container.clientWidth || window.innerWidth;
    const vh = this.container.clientHeight || window.innerHeight;
    this.closingTargetRect =
      currentHeroRect || this.callbacks.getProjectHeroRect() || computeCanonicalHeroRect(vw, vh);

    // Make sure the detached mesh is visible and positioned right on top of the flat project plate
    this.transitionValues.morph = 1;
    this.transitionValues.lift = 0;
    this.transitionValues.bgDarkness = 1;
    this.transitionValues.stripOpacity = 0;
    this.transitionValues.stripRetreatZ = -1.1;
    this.transitionValues.flatMix = 1;

    this.ribbon.mesh.visible = true;
    this.ribbonUniforms.uHiddenSlot.value = closingSlot;
    this.detachedUniforms.uProjectIndex.value = this.machine.selectedProjectIndex;
    this.colorMixes[this.machine.selectedProjectIndex] = 1;
    this.syncFrameColorUniforms();
    this.detachedUniforms.uFrameColor.value.copy(
      this.ribbonUniforms.uFrameColors.value[this.machine.selectedProjectIndex],
    );
    this.detachedFrame.mesh.visible = true;
    this.updateDetachedGeometryForClosing();

    const tl = gsap.timeline({
      onComplete: () => {
        this.detachedFrame.mesh.visible = false;
        this.ribbonUniforms.uHiddenSlot.value = -99999.0;
        this.ribbonMaterial.opacity = 1;
        this.ribbon.mesh.position.z = 0;
        this.closingTargetRect = null;
        this.machine = transitionStateReducer(this.machine, { type: 'FINISH_CLOSE' });

        // If returning to frame 01 (e.g. Chapter 13 VOLTAR AO INÍCIO), glide cleanly to the nearest slot for target index
        if (targetProjectIndexAfterClose !== undefined) {
          const curSlot = Math.round(this.scrollController.state.current);
          const curIdx = wrapProjectIndex(curSlot);
          let delta = targetProjectIndexAfterClose - curIdx;
          if (delta > Math.floor(PROJECT_COUNT / 2)) delta -= PROJECT_COUNT;
          if (delta < -Math.floor(PROJECT_COUNT / 2)) delta += PROJECT_COUNT;
          this.scrollController.setTargetSlot(curSlot + delta, this.reducedMotion);
        }

        this.callbacks.onTransitionProgress(0);
        this.callbacks.onPhaseChange(
          this.machine.phase,
          targetProjectIndexAfterClose ?? this.machine.selectedProjectIndex,
          null,
        );
      },
    });

    // Coordinated 1.08s reverse cinematic choreography
    tl.to(
      this.transitionValues,
      {
        flatMix: 0,
        duration: 0.4,
        ease: 'power2.out',
      },
      0.0,
    );

    tl.to(
      this.transitionValues,
      {
        bgDarkness: 0,
        stripOpacity: 1,
        stripRetreatZ: 0,
        duration: 0.78,
        ease: 'power3.inOut',
        onUpdate: () => {
          this.callbacks.onTransitionProgress(this.transitionValues.bgDarkness);
        },
      },
      0.12,
    );

    // Arch slightly outward as it curves back into the film slot, then settle cleanly flush
    tl.to(
      this.transitionValues,
      {
        lift: 0.34,
        duration: 0.44,
        ease: 'power2.out',
      },
      0.08,
    );
    tl.to(
      this.transitionValues,
      {
        lift: 0,
        duration: 0.52,
        ease: 'power3.inOut',
      },
      0.54,
    );

    tl.to(
      this.transitionValues,
      {
        morph: 0,
        duration: 1.0,
        ease: 'power3.inOut',
      },
      0.06,
    );

    this.activeTimeline = tl;
  }

  /**
   * Stage 1–5 Cinematic Shared-Element Opening Transition (Clicking a 3D Film Frame).
   */
  private startOpenTransition(slot: number, projectIndex: number): void {
    if (this.machine.phase !== 'HOME') return;

    this.activeTimeline?.kill();
    this.machine = transitionStateReducer(this.machine, {
      type: 'START_OPEN',
      slot,
      projectIndex,
    });

    // Clear hover state immediately
    if (this.currentHover) {
      this.currentHover = null;
      this.callbacks.onHoverChange(null);
    }

    // Stage 1: Capture exact current deformed 3D vertices of the clicked frame
    this.detachedFrame.captureFromFilmSlot(
      slot,
      this.scrollController.state.current,
      this.scrollController.state.velocity,
      this.elapsedTime,
      this.responsiveScale,
    );

    this.transitionValues.morph = 0;
    this.transitionValues.lift = 0;
    this.transitionValues.bgDarkness = 0;
    this.transitionValues.stripOpacity = 1;
    this.transitionValues.stripRetreatZ = 0;
    this.transitionValues.flatMix = 0;

    // Stage 2: Extract plate from film strip (hollowing out its exact slot aperture behind it)
    this.ribbonUniforms.uHiddenSlot.value = slot;
    this.detachedUniforms.uProjectIndex.value = projectIndex;
    this.detachedUniforms.uFrameColor.value.copy(
      this.ribbonUniforms.uFrameColors.value[projectIndex],
    );
    this.detachedFrame.mesh.visible = true;
    this.detachedUniforms.uFlatMix.value = 0;

    this.callbacks.onPhaseChange(this.machine.phase, projectIndex, slot);

    const tl = gsap.timeline({
      onComplete: () => {
        this.machine = transitionStateReducer(this.machine, { type: 'FINISH_OPEN' });
        this.ribbon.mesh.visible = false;
        this.detachedFrame.mesh.visible = false;
        this.callbacks.onTransitionProgress(1);
        this.callbacks.onPhaseChange(
          this.machine.phase,
          this.machine.selectedProjectIndex,
          this.machine.selectedSlot,
        );
      },
    });

    // Physical detachment lift forward off the film strip
    tl.to(
      this.transitionValues,
      {
        lift: 0.56,
        duration: 0.38,
        ease: 'power2.out',
      },
      0,
    );
    tl.to(
      this.transitionValues,
      {
        lift: 0,
        duration: 0.78,
        ease: 'power3.inOut',
      },
      0.38,
    );

    // Stage 3: Flatten curvature & enlarge to centered 3:2 target plate
    tl.to(
      this.transitionValues,
      {
        morph: 1,
        duration: 1.28,
        ease: 'power3.inOut',
      },
      0.08,
    );

    // Stage 4: Transition background light -> black & fade surrounding film behind detached frame
    tl.to(
      this.transitionValues,
      {
        bgDarkness: 1,
        stripOpacity: 0,
        stripRetreatZ: -1.15,
        duration: 0.86,
        ease: 'power2.inOut',
        onUpdate: () => {
          this.callbacks.onTransitionProgress(this.transitionValues.bgDarkness);
        },
      },
      0.28,
    );

    // Blend PBR directional shading cleanly into flat #B8B8B8 for seamless DOM handoff
    tl.to(
      this.transitionValues,
      {
        flatMix: 1,
        duration: 0.44,
        ease: 'power2.inOut',
      },
      0.9,
    );

    this.activeTimeline = tl;
  }

  private updateCameraForViewport(vw: number, vh: number): void {
    const aspect = Math.max(vw / Math.max(vh, 1), 0.4);
    this.camera.aspect = aspect;

    if (vw < 640) {
      // Mobile portrait: pull camera slightly back and scale gently so curved film fills center cleanly
      this.camera.fov = 44;
      this.baseCameraZ = 8.8;
      this.responsiveScale = 0.86;
    } else if (vw < 1024) {
      this.camera.fov = 40;
      this.baseCameraZ = 8.0;
      this.responsiveScale = 0.94;
    } else {
      // Desktop 1440x900 baseline: film occupies ~48–62% viewport height across its wave crests
      this.camera.fov = 38;
      this.baseCameraZ = 7.45;
      this.responsiveScale = 1.0;
    }
    this.camera.position.set(this.cameraParallaxX, this.cameraParallaxY, this.baseCameraZ);
    this.camera.lookAt(0, 0, 0);
    this.camera.updateProjectionMatrix();
  }

  private updateDetachedGeometryForOpening(): void {
    const vw = this.container.clientWidth || window.innerWidth;
    const vh = this.container.clientHeight || window.innerHeight;
    const targetRect = computeCanonicalHeroRect(vw, vh);

    this.detachedFrame.updateMorph({
      progress: this.transitionValues.morph,
      lift: this.transitionValues.lift,
      targetRect,
      viewportW: vw,
      viewportH: vh,
      camera: this.camera,
    });
  }

  private updateDetachedGeometryForClosing(): void {
    if (this.machine.selectedSlot === null) return;
    const vw = this.container.clientWidth || window.innerWidth;
    const vh = this.container.clientHeight || window.innerHeight;
    const targetRect = this.closingTargetRect || computeCanonicalHeroRect(vw, vh);

    this.detachedFrame.updateMorph({
      progress: this.transitionValues.morph,
      lift: this.transitionValues.lift,
      targetRect,
      viewportW: vw,
      viewportH: vh,
      camera: this.camera,
      liveFilmParams: {
        slot: this.machine.selectedSlot,
        scrollPos: this.scrollController.state.current,
        velocity: this.scrollController.state.velocity,
        time: this.elapsedTime,
        responsiveScale: this.responsiveScale,
      },
    });
  }

  private performRaycast(): HoverInfo | null {
    if (this.machine.phase !== 'HOME' || this.overlayBlocked) return null;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObject(this.ribbon.mesh, false);
    if (hits.length === 0) return null;
    const resolved = this.ribbon.resolveHit(hits[0]);
    if (!resolved) return null;
    return {
      slot: resolved.slot,
      projectIndex: resolved.projectIndex,
    };
  }

  private handlePointerMove = (e: PointerEvent): void => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    if (e.pointerType === 'touch') return;

    // Subtle organic 3D perspective parallax responsive to pointer position on HOME
    if (this.machine.phase === 'HOME' && !this.overlayBlocked) {
      this.targetParallaxX = THREE.MathUtils.clamp(this.pointerNdc.x, -1, 1) * 0.24;
      this.targetParallaxY = THREE.MathUtils.clamp(this.pointerNdc.y, -1, 1) * 0.16;
    }

    const now = performance.now();
    if (now - this.lastRaycastTime < 32) return; // ~30Hz hover raycast throttle
    this.lastRaycastTime = now;

    const hit = this.performRaycast();
    const changed =
      (hit === null) !== (this.currentHover === null) ||
      (hit !== null &&
        this.currentHover !== null &&
        (hit.slot !== this.currentHover.slot ||
          hit.projectIndex !== this.currentHover.projectIndex));

    if (changed) {
      this.currentHover = hit;
      this.callbacks.onHoverChange(hit);
    }
  };

  private handlePointerLeave = (): void => {
    this.pointerNdc.set(-99, -99);
    this.targetParallaxX = 0;
    this.targetParallaxY = 0;
    if (this.currentHover) {
      this.currentHover = null;
      this.callbacks.onHoverChange(null);
    }
  };

  private handleClick = (e: MouseEvent): void => {
    if (this.machine.phase !== 'HOME' || this.overlayBlocked) return;
    if (this.scrollController.didDragRecently()) {
      this.scrollController.resetDragDistance();
      return;
    }

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    const hit = this.performRaycast();
    if (hit) {
      this.startOpenTransition(hit.slot, hit.projectIndex);
    }
  };

  private handleResize = (): void => {
    if (this.disposed) return;
    const vw = this.container.clientWidth || window.innerWidth;
    const vh = this.container.clientHeight || window.innerHeight;
    this.updateCameraForViewport(vw, vh);
    this.renderer.setSize(vw, vh);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
  };

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
  };

  private reportActiveProject(force = false): void {
    const centerSlot = Math.round(this.scrollController.state.current);
    const activeIdx = wrapProjectIndex(centerSlot);
    if (force || activeIdx !== this.lastReportedProjectIndex) {
      this.lastReportedProjectIndex = activeIdx;
      this.callbacks.onActiveProjectChange(activeIdx);
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private syncFrameColorUniforms(): void {
    const uniformColors = this.ribbonUniforms.uFrameColors.value;
    for (let i = 0; i < PROJECT_COUNT; i++) {
      uniformColors[i]
        .copy(this.defaultColors[i])
        .lerp(this.interactiveColors[i], this.colorMixes[i]);
    }
  }

  private updateFrameColors(dt: number): void {
    const activeIdx = wrapProjectIndex(Math.round(this.scrollController.state.current));
    const hoveredIdx =
      this.machine.phase === 'HOME' && this.currentHover
        ? this.currentHover.projectIndex
        : null;
    const selectedIdx =
      this.machine.phase !== 'HOME' ? this.machine.selectedProjectIndex : null;

    stepFrameColorMixes(
      this.colorMixes,
      activeIdx,
      hoveredIdx,
      selectedIdx,
      dt,
    );
    this.syncFrameColorUniforms();

    if (this.machine.phase === 'OPENING' || this.machine.phase === 'CLOSING') {
      const idx = this.machine.selectedProjectIndex;
      this.detachedUniforms.uFrameColor.value.copy(
        this.ribbonUniforms.uFrameColors.value[idx],
      );
    }
  }

  private tick = (): void => {
    if (this.disposed) return;

    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    // Smoothly damp 3D camera parallax (disabled in Reading Mode / reduced motion; re-centered during transitions)
    const allowParallax =
      this.machine.phase === 'HOME' && !this.overlayBlocked && !this.reducedMotion;
    const desiredPX = allowParallax ? this.targetParallaxX : 0;
    const desiredPY = allowParallax ? this.targetParallaxY : 0;
    const parallaxAlpha = 1 - Math.exp(-(this.machine.phase === 'HOME' ? 3.2 : 7.5) * dt);
    this.cameraParallaxX += (desiredPX - this.cameraParallaxX) * parallaxAlpha;
    this.cameraParallaxY += (desiredPY - this.cameraParallaxY) * parallaxAlpha;
    if (Math.abs(this.cameraParallaxX) < 0.0005) this.cameraParallaxX = 0;
    if (Math.abs(this.cameraParallaxY) < 0.0005) this.cameraParallaxY = 0;
    this.camera.position.set(this.cameraParallaxX, this.cameraParallaxY, this.baseCameraZ);
    this.camera.lookAt(0, 0, 0);

    if (this.machine.phase === 'HOME') {
      if (!this.reducedMotion) {
        this.elapsedTime += dt;
      }
      const scroll = this.scrollController.step(dt);
      this.updateFrameColors(dt);
      this.ribbon.mesh.visible = true;
      this.ribbonMaterial.opacity = 1;
      this.ribbon.mesh.position.z = 0;
      this.ribbonUniforms.uTime.value = this.elapsedTime;
      this.ribbon.update(
        scroll.current,
        scroll.velocity,
        this.elapsedTime,
        this.responsiveScale,
      );
      this.currentBgColor.copy(BG_LIGHT);
      this.reportActiveProject();
      this.callbacks.onScrollVelocity?.(Math.abs(scroll.velocity));
    } else if (this.machine.phase === 'OPENING') {
      this.callbacks.onScrollVelocity?.(0);
      this.elapsedTime += dt * 0.35;
      this.updateFrameColors(dt);
      // Keep surrounding film subtly alive behind the extracting frame
      this.ribbonMaterial.opacity = this.transitionValues.stripOpacity;
      this.ribbon.mesh.position.z = this.transitionValues.stripRetreatZ;
      this.ribbonUniforms.uTime.value = this.elapsedTime;
      this.ribbon.update(
        this.scrollController.state.current,
        this.scrollController.state.velocity * (1 - this.transitionValues.morph),
        this.elapsedTime,
        this.responsiveScale,
      );

      this.detachedUniforms.uFlatMix.value = this.transitionValues.flatMix;
      this.updateDetachedGeometryForOpening();

      this.currentBgColor
        .copy(BG_LIGHT)
        .lerp(BG_DARK, this.transitionValues.bgDarkness);
    } else if (this.machine.phase === 'CLOSING') {
      this.callbacks.onScrollVelocity?.(0);
      this.elapsedTime += dt * 0.5;
      this.updateFrameColors(dt);
      this.ribbon.mesh.visible = true;
      this.ribbonMaterial.opacity = this.transitionValues.stripOpacity;
      this.ribbon.mesh.position.z = this.transitionValues.stripRetreatZ;
      this.ribbonUniforms.uTime.value = this.elapsedTime;
      this.ribbon.update(
        this.scrollController.state.current,
        0,
        this.elapsedTime,
        this.responsiveScale,
      );

      this.detachedUniforms.uFlatMix.value = this.transitionValues.flatMix;
      this.updateDetachedGeometryForClosing();

      this.currentBgColor
        .copy(BG_LIGHT)
        .lerp(BG_DARK, this.transitionValues.bgDarkness);
    } else if (this.machine.phase === 'PROJECT') {
      this.callbacks.onScrollVelocity?.(0);
      // Scene stays dark & lightweight while user scrolls the DOM Project Gallery
      this.currentBgColor.copy(BG_DARK);
    }

    // Only invoke WebGL render when canvas is visually active (avoid wasting CPU during static PROJECT scroll)
    if (this.machine.phase !== 'PROJECT') {
      this.renderer.render(this.scene, this.camera);
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.activeTimeline?.kill();

    window.removeEventListener('resize', this.handleResize);
    this.renderer.domElement.removeEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.removeEventListener('pointerleave', this.handlePointerLeave);
    this.renderer.domElement.removeEventListener('click', this.handleClick);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);

    this.scrollController.dispose();
    this.ribbon.dispose();
    this.detachedFrame.dispose();
    this.ribbonMaterial.dispose();
    this.detachedMaterial.dispose();
    this.textures.dispose();
    this.scene.environment?.dispose();
    this.renderer.dispose();

    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
