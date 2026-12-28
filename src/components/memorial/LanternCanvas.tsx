"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export function LanternCanvas({ count = 18 }: { count?: number }) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let rafId = 0;

    try {
      const width = container.clientWidth || 800;
      const height = container.clientHeight || 300;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
      camera.position.z = 8;

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      container.appendChild(renderer.domElement);

      const geometry = new THREE.SphereGeometry(0.14, 12, 12);
      const lanterns: Array<{
        mesh: THREE.Mesh;
        speed: number;
        drift: number;
        phase: number;
      }> = [];

      const palette = [0xfde68a, 0xfcd34d, 0xfbbf24, 0xfef3c7];
      for (let i = 0; i < count; i++) {
        const material = new THREE.MeshBasicMaterial({
          color: palette[i % palette.length],
          transparent: true,
          opacity: 0.45 + (i % 4) * 0.12,
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 7,
          (Math.random() - 0.5) * 4,
        );
        const s = 0.6 + Math.random() * 0.9;
        mesh.scale.set(s, s * 1.25, s);
        scene.add(mesh);
        lanterns.push({
          mesh,
          speed: 0.004 + Math.random() * 0.008,
          drift: 0.002 + Math.random() * 0.003,
          phase: Math.random() * Math.PI * 2,
        });
      }

      const handleResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || 800;
        const h = container.clientHeight || 300;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener("resize", handleResize);

      let tick = 0;
      const animate = () => {
        rafId = window.requestAnimationFrame(animate);
        tick += 0.015;
        for (const item of lanterns) {
          item.mesh.position.y += item.speed;
          item.mesh.position.x += Math.sin(tick + item.phase) * item.drift;
          if (item.mesh.position.y > 4.5) {
            item.mesh.position.y = -4.5;
            item.mesh.position.x = (Math.random() - 0.5) * 14;
          }
        }
        renderer?.render(scene, camera);
      };
      animate();

      return () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener("resize", handleResize);
        geometry.dispose();
        for (const item of lanterns) {
          (item.mesh.material as THREE.Material).dispose();
        }
        renderer?.dispose();
        if (renderer?.domElement && renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch {
      // Ambient CSS radial glow remains visible when WebGL is unavailable.
      return undefined;
    }
  }, [count]);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(251,191,36,0.22),transparent_40%),radial-gradient(circle_at_75%_25%,rgba(253,230,138,0.18),transparent_38%),radial-gradient(circle_at_50%_80%,rgba(245,158,11,0.15),transparent_42%)]"
      />
      <div ref={containerRef} aria-hidden="true" className="pointer-events-none absolute inset-0" />
    </>
  );
}
