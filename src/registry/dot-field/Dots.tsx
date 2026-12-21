import { useLayoutEffect, useRef } from "react";

type DotsProps = { dark: boolean; spacing?: number; radius?: number };

export default function Dots({ dark, spacing = 24, radius = 200 }: DotsProps) {
  spacing = Math.max(1, spacing);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  useLayoutEffect(() => {
    const el = canvas.current!;
    const context = el.getContext("2d");
    if (!context) return;
    const ctx = context;
    el.classList.add("ready");
    const fine = matchMedia("(pointer: fine) and (hover: hover)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const clearRadius = 14;
    const active = new Map<
      number,
      { x: number; y: number; dx: number; dy: number; strength: number }
    >();
    const rest = document.createElement("canvas");
    const restCtx = rest.getContext("2d")!;
    let cols = 0,
      rows = 0,
      frame = 0,
      last = 0;
    let px = 0,
      py = 0,
      inside = false;
    let resolution: MediaQueryList;

    function dot(x: number, y: number, strength: number) {
      const r = 1 + strength * 1.1;
      ctx.beginPath();
      ctx.arc(x, y, r + 0.65, 0, Math.PI * 2);
      ctx.fillStyle = dark ? "#0003" : "#ffffff88";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = dark ? "#344139" : y < 50 ? "#d9d3ce" : "#e5dfda";
      ctx.fill();
      if (strength) {
        ctx.globalAlpha = strength;
        ctx.fillStyle = dark ? "#89968b" : "#89837e";
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    function paint(now: number) {
      frame = 0;
      const dt = Math.min(60, now - last);
      last = now;
      if (inside) {
        const col = Math.floor(px / spacing),
          row = Math.floor(py / spacing);
        const reach = Math.ceil(radius / spacing) + 1;
        for (
          let j = Math.max(row - reach, 0);
          j <= Math.min(row + reach, rows - 1);
          j++
        ) {
          for (
            let i = Math.max(col - reach, 0);
            i <= Math.min(col + reach, cols - 1);
            i++
          ) {
            const key = j * cols + i;
            if (active.has(key)) continue;
            const x = (i + 0.5) * spacing,
              y = (j + 0.5) * spacing;
            if (Math.hypot(x - px, y - py) < radius)
              active.set(key, { x, y, dx: 0, dy: 0, strength: 0 });
          }
        }
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, el.width, el.height);
      ctx.drawImage(rest, 0, 0);
      ctx.setTransform(
        Math.min(devicePixelRatio, 2),
        0,
        0,
        Math.min(devicePixelRatio, 2),
        0,
        0,
      );
      // Remove each static mark before drawing its displaced position.
      for (const d of active.values()) ctx.clearRect(d.x - 4, d.y - 4, 8, 8);
      let moving = false;
      for (const [key, d] of active) {
        const x = d.x - px,
          y = d.y - py;
        const distance = Math.hypot(x, y);
        const t = Math.min(1, distance / radius);
        const influence = inside ? (1 - t * t) ** 2 : 0;
        const k = Math.min(1, t * 5);
        const push =
          15 * k * k * (3 - 2 * k) * influence +
          Math.max(0, clearRadius - distance) * influence;
        const scale = distance ? push / distance : push;
        const ease = 1 - Math.exp(-dt / (influence ? 43 : 92));
        const dx =
          (distance ? x : 1) * scale +
          (inside
            ? Math.sin(now * 0.003 + d.x * 0.03 + d.y * 0.02) * influence
            : 0);
        const dy = y * scale;
        d.dx += (dx - d.dx) * ease;
        d.dy += (dy - d.dy) * ease;
        d.strength += (influence - d.strength) * ease;
        if (
          Math.abs(dx - d.dx) +
            Math.abs(dy - dy) +
            10 * Math.abs(influence - d.strength) <
          (influence ? 0.025 : 0.25)
        ) {
          d.dx = dx;
          d.dy = dy;
          d.strength = influence;
          if (!influence) active.delete(key);
        } else moving = true;
        if (
          !inside ||
          Math.hypot(d.x + d.dx - px, d.y + d.dy - py) >= clearRadius
        )
          dot(d.x + d.dx, d.y + d.dy, d.strength);
      }
      if (moving || inside) frame = requestAnimationFrame(paint);
    }
    function schedule() {
      if (frame || document.hidden) return;
      last = performance.now() - 16;
      frame = requestAnimationFrame(paint);
    }
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      inside = false;
      pointer.current = null;
      active.clear();
      if (document.hidden) return;
      const scale = Math.min(devicePixelRatio, 2);
      el.width = Math.round(el.clientWidth * scale);
      el.height = Math.round(el.clientHeight * scale);
      rest.width = el.width;
      rest.height = el.height;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      cols = Math.ceil(el.clientWidth / spacing);
      rows = Math.ceil(el.clientHeight / spacing);
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++)
          dot((i + 0.5) * spacing, (j + 0.5) * spacing, 0);
      restCtx.drawImage(el, 0, 0);
      resolution?.removeEventListener("change", reset);
      resolution = matchMedia(`(resolution: ${devicePixelRatio}dppx)`);
      resolution.addEventListener("change", reset);
    }
    function leave() {
      inside = false;
      pointer.current = null;
      if (active.size) schedule();
    }
    function move(e: PointerEvent) {
      if (
        document.hidden ||
        reduced.matches ||
        !fine.matches ||
        e.pointerType === "touch"
      )
        return leave();
      px = e.clientX;
      py = e.clientY;
      inside = true;
      pointer.current = { x: px, y: py };
      schedule();
    }
    const previous = pointer.current;
    reset();
    if (previous && fine.matches && !reduced.matches && !document.hidden) {
      px = previous.x;
      py = previous.y;
      inside = true;
      pointer.current = previous;
      paint(performance.now());
    }
    const controller = new AbortController();
    const options = { signal: controller.signal };
    window.addEventListener("resize", reset, options);
    window.addEventListener("pointermove", move, options);
    window.addEventListener("pointercancel", leave, options);
    window.addEventListener("blur", leave, options);
    document.documentElement.addEventListener("pointerleave", leave, options);
    document.addEventListener("visibilitychange", reset, options);
    reduced.addEventListener("change", reset, options);
    fine.addEventListener("change", reset, options);
    return () => {
      controller.abort();
      resolution?.removeEventListener("change", reset);
      cancelAnimationFrame(frame);
    };
  }, [dark, radius, spacing]);
  return <canvas ref={canvas} className="dots" aria-hidden="true" />;
}
