"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";

type WebGLShaderProps = {
  className?: string;
};

type ShaderMode = "fallback" | "shader";

let cachedWebGLMode: ShaderMode | null = null;

const WebGLShaderInternal = dynamic(
  () =>
    import("@/components/ui/web-gl-shader-internal").then(
      (module) => module.WebGLShaderInternal,
    ),
  {
    ssr: false,
    loading: () => null,
  },
);

function ShaderFallback({ className }: WebGLShaderProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 -z-20 size-full bg-[radial-gradient(ellipse_at_50%_50%,#0f1e3d_0%,#080b12_70%)]",
        className,
      )}
    />
  );
}

function getWebGLMode(): ShaderMode {
  if (cachedWebGLMode) {
    return cachedWebGLMode;
  }

  const canvas = document.createElement("canvas");
  const gl =
    canvas.getContext("webgl") ||
    canvas.getContext("experimental-webgl");

  const navigatorWithDeviceMemory = navigator as Navigator & {
    deviceMemory?: number;
  };
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const isLowMemoryDevice =
    typeof navigatorWithDeviceMemory.deviceMemory === "number" &&
    navigatorWithDeviceMemory.deviceMemory < 2;

  if (!gl || prefersReducedMotion || isLowMemoryDevice) {
    cachedWebGLMode = "fallback";
    return "fallback";
  }

  cachedWebGLMode = "shader";
  return "shader";
}

function subscribeToWebGLMode(onStoreChange: () => void) {
  const frameId = window.requestAnimationFrame(onStoreChange);
  return () => window.cancelAnimationFrame(frameId);
}

function getServerWebGLMode(): ShaderMode {
  return "fallback";
}

export function WebGLShader({ className }: WebGLShaderProps) {
  const mode = useSyncExternalStore(
    subscribeToWebGLMode,
    getWebGLMode,
    getServerWebGLMode,
  );

  if (mode !== "shader") {
    return <ShaderFallback className={className} />;
  }

  return (
    <>
      <ShaderFallback className={className} />
      <WebGLShaderInternal className={className} />
    </>
  );
}
