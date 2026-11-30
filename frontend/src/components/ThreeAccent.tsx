import { useEffect, useRef } from "react";

type ThreeAccentProps = { className?: string };

/** A small, low-cost animated globe used as a visual marker for the app. */
export function ThreeAccent({ className = "" }: ThreeAccentProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let stopped = false;
    let disposeScene: (() => void) | undefined;

    const startScene = async () => {
      const THREE = await import("three");
      if (stopped) return;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
      } catch {
        host.classList.add("three-accent-fallback");
        return;
      }

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 10);
      camera.position.z = 3.6;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(64, 64, false);
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.domElement.setAttribute("aria-hidden", "true");
      host.appendChild(renderer.domElement);

      const globe = new THREE.Group();
      scene.add(globe);

      const wireSphere = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.88, 2),
        new THREE.MeshBasicMaterial({
          color: 0x67ae80,
          wireframe: true,
          transparent: true,
          opacity: 0.32,
        }),
      );
      globe.add(wireSphere);

      const positions: number[] = [];
      const pointCount = 54;
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      for (let index = 0; index < pointCount; index += 1) {
        const y = 1 - (index / (pointCount - 1)) * 2;
        const radius = Math.sqrt(1 - y * y);
        const angle = goldenAngle * index;
        positions.push(
          Math.cos(angle) * radius * 0.9,
          y * 0.9,
          Math.sin(angle) * radius * 0.9,
        );
      }

      const pointGeometry = new THREE.BufferGeometry();
      pointGeometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(positions, 3),
      );
      const points = new THREE.Points(
        pointGeometry,
        new THREE.PointsMaterial({
          color: 0x2c8058,
          size: 0.055,
          transparent: true,
          opacity: 0.9,
          sizeAttenuation: true,
        }),
      );
      globe.add(points);

      const connectionPositions: number[] = [];
      for (let index = 0; index < pointCount; index += 1) {
        for (let next = index + 1; next < pointCount; next += 1) {
          const offsetA = index * 3;
          const offsetB = next * 3;
          const dx = positions[offsetA] - positions[offsetB];
          const dy = positions[offsetA + 1] - positions[offsetB + 1];
          const dz = positions[offsetA + 2] - positions[offsetB + 2];
          if (dx * dx + dy * dy + dz * dz < 0.17) {
            connectionPositions.push(
              positions[offsetA],
              positions[offsetA + 1],
              positions[offsetA + 2],
              positions[offsetB],
              positions[offsetB + 1],
              positions[offsetB + 2],
            );
          }
        }
      }
      const connectionGeometry = new THREE.BufferGeometry();
      connectionGeometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(connectionPositions, 3),
      );
      const connections = new THREE.LineSegments(
        connectionGeometry,
        new THREE.LineBasicMaterial({
          color: 0x75b78b,
          transparent: true,
          opacity: 0.3,
        }),
      );
      globe.add(connections);

      const orbit = new THREE.Mesh(
        new THREE.TorusGeometry(1.13, 0.009, 4, 96),
        new THREE.MeshBasicMaterial({
          color: 0x92caa4,
          transparent: true,
          opacity: 0.55,
        }),
      );
      orbit.rotation.x = Math.PI * 0.33;
      orbit.rotation.y = -Math.PI * 0.12;
      globe.add(orbit);

      let frame = 0;
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const render = (time: number) => {
        if (!reducedMotion) {
          globe.rotation.y = time * 0.00012;
          globe.rotation.x = Math.sin(time * 0.00016) * 0.09;
        }
        renderer.render(scene, camera);
        if (!reducedMotion) frame = window.requestAnimationFrame(render);
      };
      frame = window.requestAnimationFrame(render);

      disposeScene = () => {
        window.cancelAnimationFrame(frame);
        renderer.dispose();
        wireSphere.geometry.dispose();
        wireSphere.material.dispose();
        pointGeometry.dispose();
        points.material.dispose();
        connections.geometry.dispose();
        connections.material.dispose();
        orbit.geometry.dispose();
        orbit.material.dispose();
        renderer.domElement.remove();
      };
    };

    void startScene().catch(() => {
      if (!stopped) host.classList.add("three-accent-fallback");
    });

    return () => {
      stopped = true;
      disposeScene?.();
    };
  }, []);

  return (
    <span
      ref={hostRef}
      className={`three-accent ${className}`.trim()}
      aria-hidden="true"
    />
  );
}
