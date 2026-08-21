import * as THREE from "three";

export interface Waypoint {
  position: [number, number, number];
  /** World-space point the camera looks at when it reaches this waypoint. */
  target: [number, number, number];
}

export interface CameraRigOptions {
  camera: THREE.PerspectiveCamera;
  waypoints: Waypoint[];
  /** Curve parameter (0-1) at which each chapter is considered "arrived". */
  chapterAnchors: number[];
  baseFov?: number;
}

/**
 * Turns scroll position into cinematic camera motion.
 *
 * Two Catmull-Rom curves run in parallel — one for the eye, one for what the
 * eye is pointed at. Sampling both at the same parameter produces fly-bys,
 * approaches and orbits from nothing more than a list of waypoints, and the
 * camera can never jump because the curves are continuous.
 */
export class CameraRig {
  readonly camera: THREE.PerspectiveCamera;

  private readonly positionCurve: THREE.CatmullRomCurve3;
  private readonly targetCurve: THREE.CatmullRomCurve3;
  private readonly chapterAnchors: number[];
  private readonly baseFov: number;

  private progress = 0;
  private smoothedProgress = 0;
  private velocity = 0;

  private readonly pointer = new THREE.Vector2();
  private readonly smoothedPointer = new THREE.Vector2();
  private readonly framing = new THREE.Vector2();
  private readonly smoothedFraming = new THREE.Vector2();

  private readonly eye = new THREE.Vector3();
  private readonly look = new THREE.Vector3();
  private readonly previousEye = new THREE.Vector3();
  private readonly right = new THREE.Vector3();
  private readonly up = new THREE.Vector3();
  private readonly forward = new THREE.Vector3();
  private readonly worldUp = new THREE.Vector3(0, 1, 0);
  private readonly lookMatrix = new THREE.Matrix4();
  private readonly lookQuaternion = new THREE.Quaternion();

  private roll = 0;
  private previousLateral = 0;
  private initialised = false;

  constructor(options: CameraRigOptions) {
    const { camera, waypoints, chapterAnchors, baseFov = 52 } = options;

    this.camera = camera;
    this.chapterAnchors = chapterAnchors;
    this.baseFov = baseFov;

    this.positionCurve = new THREE.CatmullRomCurve3(
      waypoints.map((waypoint) => new THREE.Vector3(...waypoint.position)),
      false,
      "catmullrom",
      0.5,
    );

    this.targetCurve = new THREE.CatmullRomCurve3(
      waypoints.map((waypoint) => new THREE.Vector3(...waypoint.target)),
      false,
      "catmullrom",
      0.5,
    );
  }

  /**
   * @param chapter index of the section currently occupying the viewport
   * @param local  0-1 progress through that section
   */
  setJourney(chapter: number, local: number) {
    const clampedChapter = Math.max(0, Math.min(this.chapterAnchors.length - 1, chapter));
    const from = this.chapterAnchors[clampedChapter];
    const to =
      this.chapterAnchors[Math.min(clampedChapter + 1, this.chapterAnchors.length - 1)];

    // Hold at the destination while the reader starts the section, then ease
    // across to the next one. Mapping scroll straight through would leave the
    // camera permanently in transit and never actually *at* a destination.
    // Both ends still reach 0 and 1 exactly, so chapters stay seamless.
    const shaped = THREE.MathUtils.smoothstep(
      THREE.MathUtils.clamp(local, 0, 1),
      0.24,
      0.94,
    );

    this.progress = THREE.MathUtils.clamp(from + (to - from) * shaped, 0, 1);
  }

  setPointer(x: number, y: number) {
    this.pointer.set(x, y);
  }

  /**
   * Offsets the subject within the frame without moving the camera, so the
   * same waypoints can put a planet on the right for desktop's left-hand
   * column and centre it on mobile. Positive x pushes the subject right.
   */
  setFraming(x: number, y: number) {
    this.framing.set(x, y);
  }

  /** Drops the camera straight onto a chapter with no travel — used on load. */
  snapTo(chapter: number, local = 0) {
    this.setJourney(chapter, local);
    this.smoothedProgress = this.progress;
    this.initialised = false;
  }

  update(delta: number, animate: boolean) {
    if (animate) {
      // Exponential smoothing keeps the response frame-rate independent and
      // gives the camera weight: it always trails the scroll slightly.
      const ease = 1 - Math.exp(-2.6 * delta);
      const previous = this.smoothedProgress;
      this.smoothedProgress += (this.progress - this.smoothedProgress) * ease;
      this.velocity = delta > 0 ? (this.smoothedProgress - previous) / delta : 0;

      const pointerEase = 1 - Math.exp(-3.2 * delta);
      this.smoothedPointer.x += (this.pointer.x - this.smoothedPointer.x) * pointerEase;
      this.smoothedPointer.y += (this.pointer.y - this.smoothedPointer.y) * pointerEase;
    } else {
      this.smoothedProgress = this.progress;
      this.velocity = 0;
      this.smoothedPointer.set(0, 0);
    }

    // Framing is eased separately so a viewport resize across the mobile
    // breakpoint slides the composition over instead of snapping.
    const framingEase = animate ? 1 - Math.exp(-4 * delta) : 1;
    this.smoothedFraming.x += (this.framing.x - this.smoothedFraming.x) * framingEase;
    this.smoothedFraming.y += (this.framing.y - this.smoothedFraming.y) * framingEase;

    const t = THREE.MathUtils.clamp(this.smoothedProgress, 0, 1);
    this.positionCurve.getPoint(t, this.eye);
    this.targetCurve.getPoint(t, this.look);

    this.forward.copy(this.look).sub(this.eye).normalize();
    this.right.crossVectors(this.forward, this.worldUp).normalize();
    this.up.crossVectors(this.right, this.forward).normalize();

    // Pushing the aim point left slides the subject right in frame. The shift
    // scales with subject distance so the framing holds at any range.
    const range = this.eye.distanceTo(this.look);
    this.look.addScaledVector(this.right, -this.smoothedFraming.x * range);
    this.look.addScaledVector(this.up, -this.smoothedFraming.y * range);

    this.forward.copy(this.look).sub(this.eye).normalize();
    this.right.crossVectors(this.forward, this.worldUp).normalize();
    this.up.crossVectors(this.right, this.forward).normalize();

    if (animate) {
      // Small parallax so the frame reacts to the cursor without swimming.
      const sway = 0.9;
      this.eye.addScaledVector(this.right, this.smoothedPointer.x * sway);
      this.eye.addScaledVector(this.up, this.smoothedPointer.y * sway * 0.6);
    }

    this.camera.position.copy(this.eye);

    // Build the orientation by hand so roll can be layered on cleanly.
    this.lookMatrix.lookAt(this.eye, this.look, this.worldUp);
    this.lookQuaternion.setFromRotationMatrix(this.lookMatrix);
    this.camera.quaternion.copy(this.lookQuaternion);

    if (animate) {
      if (!this.initialised) {
        this.previousEye.copy(this.eye);
        this.initialised = true;
      }

      // Roll into lateral movement, the way a pilot would.
      const lateral = this.eye.x - this.previousEye.x;
      const smoothing = 1 - Math.exp(-3 * delta);
      this.previousLateral += (lateral - this.previousLateral) * smoothing;
      this.previousEye.copy(this.eye);

      const targetRoll = THREE.MathUtils.clamp(-this.previousLateral * 0.045, -0.07, 0.07);
      this.roll += (targetRoll - this.roll) * (1 - Math.exp(-2.2 * delta));
      this.camera.rotateZ(this.roll);

      // Widen the lens a touch at speed for a sense of acceleration.
      const targetFov = this.baseFov + THREE.MathUtils.clamp(Math.abs(this.velocity) * 90, 0, 7);
      this.camera.fov += (targetFov - this.camera.fov) * (1 - Math.exp(-3 * delta));
      this.camera.updateProjectionMatrix();
    } else if (this.camera.fov !== this.baseFov) {
      this.camera.fov = this.baseFov;
      this.camera.updateProjectionMatrix();
    }
  }

  /** Normalised travel speed, used to scale motion-reactive effects. */
  getSpeed() {
    return Math.min(Math.abs(this.velocity) * 12, 1);
  }

  getProgress() {
    return this.smoothedProgress;
  }

  setBaseFov(fov: number) {
    this.camera.fov = fov;
    this.camera.updateProjectionMatrix();
  }
}
