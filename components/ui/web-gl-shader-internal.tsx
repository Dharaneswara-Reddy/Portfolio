"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { cn } from "@/lib/utils";

type WebGLShaderInternalProps = {
  className?: string;
};

const vertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = `
  precision highp float;

  uniform float u_time;
  uniform vec2 u_resolution;
  varying vec2 vUv;

  float wave(vec2 uv, float speed, float scale, float offset) {
    return sin((uv.x * scale) + (uv.y * 3.4) + u_time * speed + offset);
  }

  void main() {
    vec2 uv = vUv;
    vec2 centered = (uv - 0.5) * vec2(u_resolution.x / u_resolution.y, 1.0);
    float dist = length(centered);

    float r = wave(uv, 0.78, 9.0, 0.0);
    float g = wave(uv + 0.015, 0.58, 12.0, 1.6);
    float b = wave(uv - 0.018, 0.92, 7.0, 3.1);

    float ribbonA = smoothstep(0.09, 0.0, abs(centered.y + 0.14 * r));
    float ribbonB = smoothstep(0.075, 0.0, abs(centered.y - 0.18 * g + 0.18));
    float ribbonC = smoothstep(0.06, 0.0, abs(centered.y - 0.12 * b - 0.22));
    float vignette = smoothstep(0.92, 0.18, dist);

    vec3 color = vec3(0.02, 0.04, 0.08);
    color += vec3(0.13, 0.42, 1.0) * ribbonA * 0.32;
    color += vec3(0.38, 0.25, 1.0) * ribbonB * 0.25;
    color += vec3(0.05, 0.78, 0.54) * ribbonC * 0.13;
    color += vec3(0.02, 0.08, 0.16) * (1.0 - dist) * 0.36;
    color *= vignette;

    float scan = sin((uv.y + u_time * 0.08) * 180.0) * 0.012;
    gl_FragColor = vec4(color + scan, 0.82);
  }
`;

export function WebGLShaderInternal({ className }: WebGLShaderInternalProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      uniforms: {
        u_time: { value: 0 },
        u_resolution: {
          value: new THREE.Vector2(mount.clientWidth, mount.clientHeight),
        },
      },
    });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      scene.remove(mesh);
      geometry.dispose();
      material.dispose();
      return;
    }

    renderer.setClearAlpha(0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const resize = () => {
      const width = mount.clientWidth || window.innerWidth;
      const height = mount.clientHeight || window.innerHeight;
      renderer.setSize(width, height, false);
      material.uniforms.u_resolution.value.set(width, height);
    };

    resize();
    window.addEventListener("resize", resize);

    let frameId = 0;
    const animate = () => {
      material.uniforms.u_time.value = performance.now() * 0.001;
      renderer.render(scene, camera);
      frameId = window.requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      scene.remove(mesh);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 -z-20 size-full", className)}
    />
  );
}
