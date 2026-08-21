import * as THREE from "three";
import { cloudTexture, terrainTexture, type TerrainStyle } from "./textures";

export interface PlanetOptions {
  radius: number;
  segments: number;
  seed: number;
  style?: TerrainStyle;
  colorLow: THREE.ColorRepresentation;
  colorHigh: THREE.ColorRepresentation;
  colorAccent?: THREE.ColorRepresentation;
  /** Elevation at which colorLow gives way to colorHigh. */
  seaLevel?: number;
  bandStrength?: number;
  specular?: number;
  rimColor?: THREE.ColorRepresentation;
  rimStrength?: number;
  /** Atmosphere shell colour; omit for airless bodies. */
  atmosphere?: THREE.ColorRepresentation;
  atmosphereStrength?: number;
  clouds?: boolean;
  cloudOpacity?: number;
  /** Lights on the unlit hemisphere, as on the launch-pad home world. */
  nightColor?: THREE.ColorRepresentation;
  nightStrength?: number;
  rotationSpeed?: number;
  axialTilt?: number;
  textureSize?: number;
}

const surfaceVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vViewDir = normalize(cameraPosition - worldPosition.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const surfaceFragment = /* glsl */ `
  uniform sampler2D uTerrain;
  uniform vec3 uColorLow;
  uniform vec3 uColorHigh;
  uniform vec3 uColorAccent;
  uniform vec3 uLightDir;
  uniform vec3 uLightColor;
  uniform vec3 uRimColor;
  uniform vec3 uNightColor;
  uniform float uLightIntensity;
  uniform float uAmbient;
  uniform float uSeaLevel;
  uniform float uBandStrength;
  uniform float uSpecular;
  uniform float uRimStrength;
  uniform float uNightStrength;
  uniform float uHover;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 terrain = texture2D(uTerrain, vUv);
    float elevation = terrain.r;

    vec3 base = mix(
      uColorLow,
      uColorHigh,
      smoothstep(uSeaLevel - 0.1, uSeaLevel + 0.22, elevation)
    );
    base = mix(base, uColorAccent, terrain.b * uBandStrength);
    // Fine detail keeps the surface from reading as flat gradient mush.
    base *= 0.86 + terrain.g * 0.28;

    vec3 normal = normalize(vNormal);
    vec3 lightDir = normalize(uLightDir);
    vec3 viewDir = normalize(vViewDir);

    float ndl = dot(normal, lightDir);
    // A soft terminator reads far more like an atmosphere than a hard cut.
    float diffuse = smoothstep(-0.18, 0.5, ndl);

    vec3 color = base * (uAmbient + diffuse * uLightIntensity) * uLightColor;

    vec3 halfVector = normalize(lightDir + viewDir);
    float specular = pow(max(dot(normal, halfVector), 0.0), 58.0);
    color += uLightColor * specular * terrain.a * uSpecular * diffuse;

    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);
    color += uRimColor * fresnel * uRimStrength * (0.3 + diffuse * 0.7);

    if (uNightStrength > 0.0) {
      float night = smoothstep(0.16, -0.28, ndl);
      // Cluster the lights on land, and only in the denser detail areas.
      float land = smoothstep(uSeaLevel, uSeaLevel + 0.14, elevation);
      float cities = smoothstep(0.62, 0.92, terrain.g) * land;
      color += uNightColor * cities * night * uNightStrength;
    }

    color += uRimColor * fresnel * uHover * 0.5;

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const atmosphereVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vViewDir = normalize(cameraPosition - worldPosition.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const atmosphereFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uLightDir;
  uniform float uStrength;
  uniform float uHover;

  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewDir);

    // Rendered on the back faces, so the glow gathers around the limb.
    float fresnel = pow(1.0 - abs(dot(normal, viewDir)), 2.6);
    float lit = smoothstep(-0.45, 0.6, dot(normal, normalize(uLightDir)));

    float alpha = fresnel * uStrength * (0.18 + lit * 0.82) * (1.0 + uHover * 0.6);
    gl_FragColor = vec4(uColor * (0.7 + lit * 0.6), alpha);
  }
`;

const cloudVertex = surfaceVertex;

const cloudFragment = /* glsl */ `
  uniform sampler2D uClouds;
  uniform vec3 uLightDir;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float cover = texture2D(uClouds, vUv).a;
    if (cover < 0.01) discard;

    vec3 normal = normalize(vNormal);
    float diffuse = smoothstep(-0.2, 0.55, dot(normal, normalize(uLightDir)));

    // Clouds catch light before the ground does, so keep a floor on brightness.
    vec3 color = vec3(0.78, 0.83, 0.95) * (0.12 + diffuse * 1.05);
    float edge = pow(1.0 - max(dot(normal, normalize(vViewDir)), 0.0), 2.0);

    gl_FragColor = vec4(color, cover * uOpacity * (0.55 + diffuse * 0.45) * (1.0 - edge * 0.35));
  }
`;

export class Planet {
  readonly group = new THREE.Group();
  /** Rotates on its own axis; children added here inherit the spin. */
  readonly surface: THREE.Mesh;
  readonly pickTarget: THREE.Mesh;
  readonly radius: number;

  private readonly surfaceMaterial: THREE.ShaderMaterial;
  private readonly atmosphereMaterial?: THREE.ShaderMaterial;
  private readonly cloudMaterial?: THREE.ShaderMaterial;
  private readonly cloudMesh?: THREE.Mesh;
  private readonly rotationSpeed: number;
  private hover = 0;
  private hoverTarget = 0;

  constructor(options: PlanetOptions) {
    const {
      radius,
      segments,
      seed,
      style = "rocky",
      colorLow,
      colorHigh,
      colorAccent = colorHigh,
      seaLevel = 0.46,
      bandStrength = 0.18,
      specular = 0.9,
      rimColor = 0x6f8fff,
      rimStrength = 0.5,
      atmosphere,
      atmosphereStrength = 1,
      clouds = false,
      cloudOpacity = 0.6,
      nightColor = 0xffd39a,
      nightStrength = 0,
      rotationSpeed = 0.03,
      axialTilt = 0.32,
      textureSize = 384,
    } = options;

    this.radius = radius;
    this.rotationSpeed = rotationSpeed;

    const geometry = new THREE.SphereGeometry(radius, segments, Math.max(12, segments / 2));

    this.surfaceMaterial = new THREE.ShaderMaterial({
      vertexShader: surfaceVertex,
      fragmentShader: surfaceFragment,
      uniforms: {
        uTerrain: { value: terrainTexture(textureSize, seed, style) },
        uColorLow: { value: new THREE.Color(colorLow) },
        uColorHigh: { value: new THREE.Color(colorHigh) },
        uColorAccent: { value: new THREE.Color(colorAccent) },
        uLightDir: { value: new THREE.Vector3(1, 0.35, 0.6).normalize() },
        uLightColor: { value: new THREE.Color(0xffffff) },
        uRimColor: { value: new THREE.Color(rimColor) },
        uNightColor: { value: new THREE.Color(nightColor) },
        uLightIntensity: { value: 1.15 },
        uAmbient: { value: 0.06 },
        uSeaLevel: { value: seaLevel },
        uBandStrength: { value: bandStrength },
        uSpecular: { value: specular },
        uRimStrength: { value: rimStrength },
        uNightStrength: { value: nightStrength },
        uHover: { value: 0 },
      },
    });

    this.surface = new THREE.Mesh(geometry, this.surfaceMaterial);
    this.surface.rotation.z = axialTilt;
    this.group.add(this.surface);
    this.pickTarget = this.surface;

    if (clouds) {
      this.cloudMaterial = new THREE.ShaderMaterial({
        vertexShader: cloudVertex,
        fragmentShader: cloudFragment,
        uniforms: {
          uClouds: { value: cloudTexture(textureSize, seed + 977) },
          uLightDir: { value: this.surfaceMaterial.uniforms.uLightDir.value },
          uOpacity: { value: cloudOpacity },
        },
        transparent: true,
        depthWrite: false,
      });

      this.cloudMesh = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 1.014, segments, Math.max(12, segments / 2)),
        this.cloudMaterial,
      );
      this.cloudMesh.rotation.z = axialTilt;
      this.group.add(this.cloudMesh);
    }

    if (atmosphere !== undefined) {
      this.atmosphereMaterial = new THREE.ShaderMaterial({
        vertexShader: atmosphereVertex,
        fragmentShader: atmosphereFragment,
        uniforms: {
          uColor: { value: new THREE.Color(atmosphere) },
          uLightDir: { value: this.surfaceMaterial.uniforms.uLightDir.value },
          uStrength: { value: atmosphereStrength },
          uHover: { value: 0 },
        },
        transparent: true,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const shell = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 1.09, segments, Math.max(12, segments / 2)),
        this.atmosphereMaterial,
      );
      this.group.add(shell);
    }
  }

  /** Points the shader's light at a world-space position. */
  setLightPosition(position: THREE.Vector3) {
    const dir = this.surfaceMaterial.uniforms.uLightDir.value as THREE.Vector3;
    dir.copy(position).sub(this.group.position).normalize();
  }

  setLightDirection(direction: THREE.Vector3) {
    (this.surfaceMaterial.uniforms.uLightDir.value as THREE.Vector3)
      .copy(direction)
      .normalize();
  }

  setLightColor(color: THREE.ColorRepresentation, intensity = 1.15) {
    (this.surfaceMaterial.uniforms.uLightColor.value as THREE.Color).set(color);
    this.surfaceMaterial.uniforms.uLightIntensity.value = intensity;
  }

  setAmbient(value: number) {
    this.surfaceMaterial.uniforms.uAmbient.value = value;
  }

  setHovered(hovered: boolean) {
    this.hoverTarget = hovered ? 1 : 0;
  }

  update(delta: number, spin = true) {
    if (spin) {
      this.surface.rotation.y += this.rotationSpeed * delta;
      if (this.cloudMesh) {
        // Clouds drift faster than the ground, as they do on Earth.
        this.cloudMesh.rotation.y += this.rotationSpeed * 1.35 * delta;
      }
    }

    if (this.hover !== this.hoverTarget) {
      // Frame-rate independent approach toward the target.
      this.hover += (this.hoverTarget - this.hover) * (1 - Math.exp(-8 * delta));
      if (Math.abs(this.hoverTarget - this.hover) < 0.001) this.hover = this.hoverTarget;

      this.surfaceMaterial.uniforms.uHover.value = this.hover;
      if (this.atmosphereMaterial) {
        this.atmosphereMaterial.uniforms.uHover.value = this.hover;
      }

      const scale = 1 + this.hover * 0.06;
      this.group.scale.setScalar(scale);
    }
  }

  dispose() {
    this.group.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        (child.material as THREE.Material).dispose();
      }
    });
  }
}
