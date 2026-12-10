import { ScrollState, stepScrollPhysics } from './filmMath';

export interface ScrollControllerOptions {
  element: HTMLElement;
  isEnabled: () => boolean;
  onDragStateChange?: (dragging: boolean) => void;
}

/**
 * Handles continuous mouse-wheel (vertical & horizontal), trackpad, touch drag/swipe,
 * mouse drag, and keyboard arrow scrolling with smooth frame-rate-independent inertia.
 */
export class ScrollController {
  public state: ScrollState = {
    target: 0.0, // Start centered on Chapter 01 (Apresentação)
    current: 0.0,
    velocity: 0,
  };

  private readonly element: HTMLElement;
  private readonly isEnabled: () => boolean;
  private readonly onDragStateChange?: (dragging: boolean) => void;

  private isPointerDown = false;
  private pointerStartX = 0;
  private pointerLastX = 0;
  private pointerMovedDist = 0;
  private activeTouchId: number | null = null;

  constructor(options: ScrollControllerOptions) {
    this.element = options.element;
    this.isEnabled = options.isEnabled;
    this.onDragStateChange = options.onDragStateChange;

    this.bindEvents();
  }

  public didDragRecently(): boolean {
    return this.pointerMovedDist > 8;
  }

  public resetDragDistance(): void {
    this.pointerMovedDist = 0;
  }

  public shiftBySlots(slotDelta: number): void {
    this.state.target += slotDelta;
    this.state.current += slotDelta;
  }

  public setTargetSlot(slot: number, immediate = false): void {
    this.state.target = slot;
    if (immediate) {
      this.state.current = slot;
      this.state.velocity = 0;
    }
  }

  public step(dt: number): ScrollState {
    this.state = stepScrollPhysics(this.state, dt, {
      dampPos: 4.8,
      dampVel: 5.5,
    });
    return this.state;
  }

  private handleWheel = (e: WheelEvent): void => {
    if (!this.isEnabled()) return;
    e.preventDefault();

    // Normalize wheel delta across mouse wheel lines and trackpad pixel deltas
    let dx = e.deltaX;
    let dy = e.deltaY;
    if (e.deltaMode === 1) {
      dx *= 24;
      dy *= 24;
    } else if (e.deltaMode === 2) {
      dx *= window.innerHeight;
      dy *= window.innerHeight;
    }

    // Vertical scroll moves film horizontally; horizontal trackpad scroll also works seamlessly
    const primaryDelta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    const sensitivity = 0.0021;
    this.state.target += primaryDelta * sensitivity;
  };

  private handlePointerDown = (e: PointerEvent): void => {
    if (!this.isEnabled()) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    this.isPointerDown = true;
    this.pointerStartX = e.clientX;
    this.pointerLastX = e.clientX;
    this.pointerMovedDist = 0;
    if (e.pointerType === 'touch') {
      this.activeTouchId = e.pointerId;
    }
    this.onDragStateChange?.(false);
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (!this.isPointerDown || !this.isEnabled()) return;
    if (this.activeTouchId !== null && e.pointerId !== this.activeTouchId) return;

    const dx = e.clientX - this.pointerLastX;
    this.pointerLastX = e.clientX;
    this.pointerMovedDist += Math.abs(dx);

    if (this.pointerMovedDist > 6) {
      this.onDragStateChange?.(true);
    }

    const dragSensitivity = e.pointerType === 'touch' ? 0.0052 : 0.0036;
    this.state.target -= dx * dragSensitivity;
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (!this.isPointerDown) return;
    if (this.activeTouchId !== null && e.pointerId !== this.activeTouchId) return;

    this.isPointerDown = false;
    this.activeTouchId = null;
    this.onDragStateChange?.(false);

    // Keep pointerMovedDist briefly so the subsequent click event knows if user was dragging
    const totalDist = Math.abs(e.clientX - this.pointerStartX);
    if (totalDist > this.pointerMovedDist) {
      this.pointerMovedDist = totalDist;
    }
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (!this.isEnabled()) return;
    if (
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement
    ) {
      return;
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      this.state.target += 1;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      this.state.target -= 1;
    }
  };

  private bindEvents(): void {
    this.element.addEventListener('wheel', this.handleWheel, { passive: false });
    this.element.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
    window.addEventListener('keydown', this.handleKeyDown);
  }

  public dispose(): void {
    this.element.removeEventListener('wheel', this.handleWheel);
    this.element.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
    window.removeEventListener('keydown', this.handleKeyDown);
  }
}
