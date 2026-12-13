
"use client";

import { useEffect, useRef } from "react";

export default function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame: number;
    let width = 0;
    let height = 0;

    const stars = Array.from({ length: 220 }, () => ({
      x: Math.random(),
      y: Math.random(),
      radius: Math.random() * 1.5 + 0.2,
      speed: Math.random() * 0.0002 + 0.00003,
      phase: Math.random() * Math.PI * 2,
    }));

    function resize() {
      if (!canvas || !ctx) return;

      width = window.innerWidth;
      height = window.innerHeight;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function animate(time: number) {
      if (!ctx) return;

      ctx.clearRect(0, 0, width, height);

      for (const star of stars) {
        star.y += star.speed;

        if (star.y > 1) {
          star.y = 0;
        }

        const opacity =
          0.45 + Math.sin(time * 0.001 + star.phase) * 0.3;

        ctx.beginPath();

        ctx.arc(
          star.x * width,
          star.y * height,
          star.radius,
          0,
          Math.PI * 2
        );

        ctx.fillStyle = `rgba(210, 220, 255, ${opacity})`;
        ctx.fill();
      }

      frame = requestAnimationFrame(animate);
    }

    resize();

    window.addEventListener("resize", resize);

    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  );
}
