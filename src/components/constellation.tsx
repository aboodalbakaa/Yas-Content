"use client";

import { useEffect, useRef } from "react";

type Node = { angle: number; radius: number; speed: number; kind: "brand" | "code"; size: number };

export function Constellation() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodes: Node[] = Array.from({ length: 16 }, (_, i) => ({
      angle: (i / 16) * Math.PI * 2,
      radius: 0.28 + (i % 4) * 0.12,
      speed: 0.01 * (i % 2 === 0 ? 1 : -0.7),
      kind: i % 3 === 0 ? "brand" : "code",
      size: i % 3 === 0 ? 3.2 : 2,
    }));
    let pointer = { x: 0, y: 0, active: false };
    let raf = 0;
    let visible = true;
    let last = 0;
    const idle = 1000 / 30;
    const active = 1000 / 60;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rect = parent.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      if (reduce) draw(performance.now());
    };

    const start = () => {
      if (reduce || !visible || raf) return;
      raf = requestAnimationFrame(draw);
    };

    const onTheme = () => {
      if (reduce) draw(performance.now());
    };

    const draw = (time: number) => {
      raf = 0;
      const minGap = pointer.active ? active : idle;
      if (!reduce && time - last < minGap) {
        raf = requestAnimationFrame(draw);
        return;
      }
      last = time;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const dark = document.documentElement.dataset.theme !== "light";
      const ink = dark ? "rgba(252,252,254,0.45)" : "rgba(3,8,10,0.4)";
      const ring = dark ? "rgba(252,252,254,0.08)" : "rgba(3,8,10,0.08)";
      const accent = dark ? "#FF2EA6" : "#C9187D";
      const cx = w * 0.5;
      const cy = h * 0.52;
      const tilt = pointer.active ? (pointer.y / h - 0.5) * 0.18 : 0.22;
      ctx.strokeStyle = ring;
      ctx.lineWidth = 1;
      for (const scale of [0.34, 0.52, 0.7]) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, w * scale * 0.42, h * scale * 0.28, tilt, 0, Math.PI * 2);
        ctx.stroke();
      }
      const positions = nodes.map((node) => {
        if (!reduce) node.angle += node.speed * 0.016;
        const rx = w * node.radius * 0.42;
        const ry = h * node.radius * 0.28;
        let x = cx + Math.cos(node.angle) * rx;
        let y = cy + Math.sin(node.angle) * ry * Math.cos(tilt) + Math.sin(tilt) * 8;
        if (pointer.active) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < 120 * (w / parent.clientWidth)) {
            const push = (120 - dist) / 120;
            x += (dx / dist) * push * 18;
            y += (dy / dist) * push * 18;
          }
        }
        return { x, y, node };
      });
      ctx.strokeStyle = ring;
      for (let i = 0; i < positions.length; i += 1) {
        const a = positions[i]!;
        const b = positions[(i + 3) % positions.length]!;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      for (const point of positions) {
        ctx.beginPath();
        ctx.fillStyle = point.node.kind === "brand" ? accent : ink;
        ctx.arc(point.x, point.y, point.node.size * (w / 900), 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduce && visible) raf = requestAnimationFrame(draw);
    };

    const onMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const dpr = canvas.width / Math.max(rect.width, 1);
      pointer = { x: (event.clientX - rect.left) * dpr, y: (event.clientY - rect.top) * dpr, active: true };
    };
    const onLeave = () => { pointer.active = false; };
    resize();
    parent.addEventListener("pointermove", onMove);
    parent.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", resize);
    window.addEventListener("yas-theme", onTheme);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      if (visible) start();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    observer.observe(parent);
    if (reduce) draw(performance.now());
    else start();
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      parent.removeEventListener("pointermove", onMove);
      parent.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", resize);
      window.removeEventListener("yas-theme", onTheme);
    };
  }, []);

  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />;
}
