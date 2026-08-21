import * as THREE from "three";

/**
 * The fine technical circles that trace each orbit. Drawn as a line loop with
 * a shader that fades the far half, so rings read as 3D rather than as decals.
 */
export function createOrbitRing(
  radius: number,
  color: THREE.ColorRepresentation = 0x6f8fff,
  opacity = 0.22,
  segments = 160,
): THREE.Line {
  const positions = new Float32Array(segments * 3);

  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = 0;
    positions[i * 3 + 2] = Math.sin(angle) * radius;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const material = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      varying float vFade;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vec3 viewDir = normalize(cameraPosition - worldPosition.xyz);
        vec3 planeNormal = normalize(mat3(modelMatrix) * vec3(0.0, 1.0, 0.0));
        // Rings seen edge-on would alias badly, so fade them as they flatten.
        vFade = pow(abs(dot(viewDir, planeNormal)), 0.6);
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vFade;
      void main() {
        gl_FragColor = vec4(uColor, uOpacity * clamp(vFade, 0.12, 1.0));
      }
    `,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const line = new THREE.LineLoop(geometry, material);
  line.frustumCulled = false;
  return line;
}
