"use client";

import { useEffect, useRef } from "react";

/**
 * Decorative 3D speedometer, after the one in the logo. three.js is loaded only when this mounts.
 * The needle sweeps up to `value` (0 to 1) and then trembles slightly; with reduced motion it just sits there.
 */
export function Speedometer({ value = 0.72, className }: { value?: number; className?: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let cancelled = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      if (cancelled) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        return; // no WebGL: the panel simply stays without the dial
      }
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
      camera.position.set(0, 0, 8);
      const dial = new THREE.Group();
      dial.position.y = -0.25;
      scene.add(dial);

      const made: { dispose: () => void }[] = [];
      const mesh = (geometry: import("three").BufferGeometry, color: number, metal = 0.4) => {
        const material = new THREE.MeshStandardMaterial({ color, metalness: metal, roughness: 0.35 });
        made.push(geometry, material);
        return new THREE.Mesh(geometry, material);
      };

      // Dial runs from 210 degrees (empty) to -30 degrees (full).
      const START = (7 * Math.PI) / 6;
      const SWEEP = (4 * Math.PI) / 3;
      const arc = (radius: number, tube: number, color: number, metal: number) => {
        const ring = mesh(new THREE.TorusGeometry(radius, tube, 16, 90, SWEEP), color, metal);
        ring.rotation.z = START - SWEEP;
        dial.add(ring);
      };
      arc(2.35, 0.11, 0xc7c9cc, 0.9);
      arc(2.08, 0.05, 0xf20d0d, 0.3);
      for (let i = 0; i <= 12; i++) {
        const angle = START - (SWEEP * i) / 12;
        const tick = mesh(new THREE.BoxGeometry(i % 3 === 0 ? 0.36 : 0.22, 0.07, 0.07), i >= 9 ? 0xf20d0d : 0xf4f4f5);
        tick.position.set(Math.cos(angle) * 1.75, Math.sin(angle) * 1.75, 0);
        tick.rotation.z = angle;
        dial.add(tick);
      }
      const needle = new THREE.Group();
      const blade = mesh(new THREE.ConeGeometry(0.09, 1.9, 16), 0xf20d0d);
      blade.rotation.z = -Math.PI / 2;
      blade.position.x = 0.85;
      needle.add(blade);
      needle.position.z = 0.15;
      dial.add(needle);
      const hub = mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.3, 32), 0xc7c9cc, 0.9);
      hub.rotation.x = Math.PI / 2;
      hub.position.z = 0.15;
      dial.add(hub);

      scene.add(new THREE.AmbientLight(0xffffff, 1.4));
      const light = new THREE.DirectionalLight(0xffffff, 2.2);
      light.position.set(2, 3, 5);
      scene.add(light);

      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.domElement.style.display = "block";
      el.appendChild(renderer.domElement);

      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const target = Math.min(1, Math.max(0, value));
      const begin = performance.now();
      const draw = (now: number) => {
        const t = still ? 1 : Math.min(1, (now - begin) / 1600);
        const eased = 1 - (1 - t) ** 3;
        const tremble = !still && t === 1 ? Math.sin(now / 130) * 0.006 + Math.sin(now / 900) * 0.012 : 0;
        needle.rotation.z = START - SWEEP * (target * eased + tremble);
        dial.rotation.y = still ? -0.25 : -0.25 + Math.sin(now / 2400) * 0.15;
        renderer.render(scene, camera);
      };
      const resize = () => {
        const { clientWidth: w, clientHeight: h } = el;
        if (!w || !h) return;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        draw(performance.now());
      };
      const observer = new ResizeObserver(resize);
      observer.observe(el);
      resize();
      if (!still) renderer.setAnimationLoop(draw);

      cleanup = () => {
        observer.disconnect();
        renderer.setAnimationLoop(null);
        made.forEach((m) => m.dispose());
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [value]);

  return <div ref={host} aria-hidden className={className} />;
}
