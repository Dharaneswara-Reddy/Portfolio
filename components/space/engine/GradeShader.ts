import * as THREE from "three";

/**
 * One combined post pass: chromatic aberration, atmospheric haze, vignette,
 * film grain and colour grading. Folding them together keeps the whole
 * cinematic look to a single fullscreen texture read instead of four.
 */
export const GradeShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uTime: { value: 0 },
    uAberration: { value: 0.0018 },
    uVignette: { value: 0.9 },
    uGrain: { value: 0.045 },
    uExposure: { value: 1.0 },
    uSaturation: { value: 1.06 },
    uShadowTint: { value: new THREE.Color(0x0a0f24) },
    uHighlightTint: { value: new THREE.Color(0xdfe6ff) },
    uHaze: { value: 0.0 },
    uHazeColor: { value: new THREE.Color(0x2a3a7a) },
  },

  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,

  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uAberration;
    uniform float uVignette;
    uniform float uGrain;
    uniform float uExposure;
    uniform float uSaturation;
    uniform vec3 uShadowTint;
    uniform vec3 uHighlightTint;
    uniform float uHaze;
    uniform vec3 uHazeColor;

    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    void main() {
      vec2 centered = vUv - 0.5;
      float radius = length(centered);

      // Aberration grows toward the edges, as real glass does — the centre of
      // frame, where the text sits, stays perfectly clean.
      vec2 offset = centered * uAberration * radius * 2.0;

      vec3 color;
      color.r = texture2D(tDiffuse, vUv + offset).r;
      color.g = texture2D(tDiffuse, vUv).g;
      color.b = texture2D(tDiffuse, vUv - offset).b;

      color *= uExposure;

      if (uHaze > 0.0) {
        // A wash of atmosphere lifts the blacks toward the palette.
        color = mix(color, uHazeColor, uHaze * smoothstep(0.1, 0.85, radius));
      }

      float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
      color = mix(vec3(luma), color, uSaturation);

      // Split-tone: cold shadows, faintly warm-neutral highlights.
      vec3 shadows = uShadowTint * (1.0 - smoothstep(0.0, 0.5, luma));
      vec3 highlights = uHighlightTint * smoothstep(0.55, 1.0, luma);
      color += shadows * 0.16;
      color = mix(color, color * highlights, 0.14);

      float vignette = smoothstep(0.92, 0.24, radius);
      color *= mix(1.0, vignette, uVignette);

      if (uGrain > 0.0) {
        float noise = hash(vUv * vec2(1920.0, 1080.0) + fract(uTime) * 91.7);
        // Weight grain toward the shadows so bright areas stay clean.
        color += (noise - 0.5) * uGrain * (1.0 - luma * 0.6);
      }

      gl_FragColor = vec4(max(color, 0.0), 1.0);
    }
  `,
};
