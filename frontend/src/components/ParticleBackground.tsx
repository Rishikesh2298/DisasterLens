import { useEffect, useRef } from "react";

type Particle = { x: number; y: number; vx: number; vy: number; size: number };

/** Lightweight ambient particles kept behind the app content. */
export function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let particleColor = "8, 127, 140";
    let particleOpacity = 0.1;
    let lineOpacity = 0.04;
    let particles: Particle[] = [];
    let frame = 0;
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let pointer: { x: number; y: number; active: boolean } = {
      x: 0,
      y: 0,
      active: false,
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const count = Math.min(54, Math.max(24, Math.round(width / 24)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.16,
        size: 1 + Math.random() * 1.5,
      }));
      draw(false);
    };

    const draw = (animate: boolean) => {
      context.clearRect(0, 0, width, height);
      if (pointer.active) {
        const glow = context.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          150,
        );
        glow.addColorStop(
          0,
          `rgba(${particleColor}, ${Math.min(0.18, particleOpacity * 0.45)})`,
        );
        glow.addColorStop(1, `rgba(${particleColor}, 0)`);
        context.fillStyle = glow;
        context.fillRect(pointer.x - 150, pointer.y - 150, 300, 300);
      }
      for (let index = 0; index < particles.length; index += 1) {
        const particle = particles[index];
        if (animate) {
          if (pointer.active) {
            const dx = particle.x - pointer.x;
            const dy = particle.y - pointer.y;
            const distance = Math.hypot(dx, dy);
            if (distance > 0 && distance < 120) {
              const force = ((120 - distance) / 120) * 0.012;
              particle.vx += (dx / distance) * force;
              particle.vy += (dy / distance) * force;
            }
          }
          particle.vx *= 0.995;
          particle.vy *= 0.995;
          particle.x = (particle.x + particle.vx + width) % width;
          particle.y = (particle.y + particle.vy + height) % height;
        }
        for (let next = index + 1; next < particles.length; next += 1) {
          const other = particles[next];
          const distance = Math.hypot(
            particle.x - other.x,
            particle.y - other.y,
          );
          if (distance < 112) {
            context.beginPath();
            context.moveTo(particle.x, particle.y);
            context.lineTo(other.x, other.y);
            context.strokeStyle = `rgba(${particleColor}, ${(1 - distance / 112) * lineOpacity})`;
            context.lineWidth = 0.7;
            context.stroke();
          }
        }
        context.beginPath();
        context.arc(
          particle.x,
          particle.y,
          particle.size * 4.2,
          0,
          Math.PI * 2,
        );
        const particleGradient = context.createRadialGradient(
          particle.x,
          particle.y,
          0,
          particle.x,
          particle.y,
          particle.size * 4.2,
        );
        particleGradient.addColorStop(
          0,
          `rgba(${particleColor}, ${particleOpacity})`,
        );
        particleGradient.addColorStop(
          0.38,
          `rgba(${particleColor}, ${particleOpacity * 0.62})`,
        );
        particleGradient.addColorStop(1, `rgba(${particleColor}, 0)`);
        context.fillStyle = particleGradient;
        context.fill();
        context.beginPath();
        context.arc(
          particle.x,
          particle.y,
          Math.max(0.65, particle.size * 0.42),
          0,
          Math.PI * 2,
        );
        context.fillStyle = `rgba(${particleColor}, ${Math.min(0.85, particleOpacity * 1.7)})`;
        context.fill();
      }
      if (animate && !document.hidden) {
        frame = window.requestAnimationFrame(() => draw(true));
      }
    };

    const run = () => {
      window.cancelAnimationFrame(frame);
      draw(!reducedMotion.matches && !document.hidden);
    };
    const refreshTheme = () => {
      const styles = getComputedStyle(document.documentElement);
      particleColor =
        styles.getPropertyValue("--particle-rgb").trim() || "8, 127, 140";
      particleOpacity =
        Number(styles.getPropertyValue("--particle-opacity")) || 0.1;
      lineOpacity =
        Number(styles.getPropertyValue("--particle-line-opacity")) || 0.04;
    };
    const onVisibilityChange = () => run();
    const onPointerMove = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY, active: true };
      if (reducedMotion.matches) draw(false);
    };
    const onPointerLeave = (event: PointerEvent) => {
      if (event.relatedTarget) return;
      pointer.active = false;
      if (reducedMotion.matches) draw(false);
    };
    const themeObserver = new MutationObserver(() => {
      refreshTheme();
      run();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerout", onPointerLeave, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotion.addEventListener("change", run);
    refreshTheme();
    resize();
    run();

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerout", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotion.removeEventListener("change", run);
      themeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="particle-background"
      aria-hidden="true"
    />
  );
}
