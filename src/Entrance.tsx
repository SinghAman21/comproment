import { useLayoutEffect, useRef, useState } from "react";

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));

export default function Entrance() {
  const [playing, setPlaying] = useState(
    () =>
      !matchMedia("(prefers-reduced-motion: reduce)").matches &&
      !sessionStorage.getItem("introduced") &&
      !location.hash &&
      !scrollY,
  );
  const stage = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!playing) return;
    const scene = stage.current!;
    const target = document.querySelector(".logo img")!.getBoundingClientRect();
    const page = scene.nextElementSibling as HTMLElement;
    const cube = scene.querySelector("svg")!;
    const front = cube.querySelector("rect")!;
    const sides = cube.querySelectorAll("path");
    const board = scene.querySelector<HTMLElement>(".board")!;
    const shadow = scene.querySelector<HTMLElement>(".shadow")!;
    const size = Math.min(innerWidth / 10, innerHeight / 7, 96);
    const edge = innerWidth / 2 + size * 0.18;
    const floor = innerHeight * 0.49;
    board.style.left = edge + "px";
    board.style.top = floor + "px";
    const start = performance.now();
    function finish() {
      sessionStorage.setItem("introduced", "1");
      setPlaying(false);
    }
    let frame = 0;
    function draw(now: number) {
      const time = (now - start) / 1000;
      if (time >= 3) return finish();
      const fall = clamp((time - 1.6) / 0.78);
      const land = smooth((time - 2.27) / 0.64);
      const reveal = smooth((time - 2.25) / 0.54);
      const roll = Math.max(0, Math.min(5, time / 0.32));
      const step = Math.min(4, Math.floor(roll));
      const phase = roll - step;
      // Pivot around the lower leading corner until the block clears the edge.
      const a = (phase * Math.PI) / 2;
      const x = edge + (4 - step + (Math.cos(a) - Math.sin(a)) / 2) * size;
      const y = floor - ((Math.cos(a) + Math.sin(a)) * size) / 2;
      const angle = ((step + phase + 2 * fall + land) * -Math.PI) / 2;
      const depth = 0.44 + 0.56 * fall;
      const skew = 0.5 * fall;
      const lift = 0.24 + 0.26 * fall;
      const scale = size + (target.width / 2 - size) * land;
      const cx = x + size * (0.22 + 0.16 * fall);
      const cy =
        y - 0.12 * size + (0.62 * size + 0.06 * innerHeight) * fall ** 2;
      const bounce = Math.sin(clamp((time - 2.91) / 0.09) * Math.PI) * 2;
      const left = cx + (target.left + target.width / 2 - cx) * land;
      const top =
        cy +
        (target.top + target.height / 2 - cy) * land -
        Math.sin(land * Math.PI) * innerHeight * 0.2 -
        bounce;
      cube.style.transform = `translate3d(${left}px,${top}px,0) scale(${scale / 100})`;
      const cos = Math.cos(angle),
        sin = Math.sin(angle);
      const matrix = [
        cos,
        sin + skew * cos,
        -sin,
        cos - skew * sin,
        -depth * 50,
        lift * 50,
      ];
      front.setAttribute("transform", "matrix(" + matrix.join(" ") + ")");
      const points = [
        [-50, -50],
        [50, -50],
        [50, 50],
        [-50, 50],
      ].map(([u, v]) => [
        matrix[0] * u + matrix[2] * v + matrix[4],
        matrix[1] * u + matrix[3] * v + matrix[5],
      ]);
      sides.forEach((side, i) => {
        const [x1, y1] = points[i === 4 ? 1 : i],
          [x2, y2] = points[i === 4 ? 2 : (i + 1) % 4];
        const dx = x2 - x1,
          dy = y2 - y1;
        const visible = dx * lift + dy * depth > 0;
        const from = i === 4 ? 5 / 12 : 0,
          to = i === 4 ? 7 / 12 : 1;
        side.setAttribute(
          "d",
          visible
            ? `M${x1 + dx * from} ${y1 + dy * from}l${depth * 100} ${-lift * 100}l${dx * (to - from)} ${dy * (to - from)}l${-depth * 100} ${lift * 100}Z`
            : "",
        );
      });
      shadow.style.transform = `translateX(${x - edge}px) scaleX(${1 - 0.3 * Math.sin(2 * a)})`;
      board.style.transform = `translateY(${-(fall ** 2) * innerHeight * 0.7}px)`;
      board.style.opacity = String(1 - smooth(fall * 1.4));
      page.style.transform = `translateY(${(1 - reveal) * innerHeight * 0.56}px)`;
      scene.style.backgroundColor = `color-mix(in srgb, var(--sheet) ${100 * (1 - reveal)}%, transparent)`;
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    const events = new AbortController();
    for (const event of ["resize", "keydown", "pointerdown", "wheel", "scroll"])
      window.addEventListener(event, finish, { signal: events.signal });
    return () => {
      page.style.transform = "";
      events.abort();
      cancelAnimationFrame(frame);
    };
  }, [playing]);

  return (
    playing && (
      <div ref={stage} className="entrance" aria-hidden="true">
        <div className="board">
          <div className="shadow-clip">
            <div className="shadow" />
          </div>
        </div>
        <svg viewBox="-150 -150 300 300">
          <path fill="#ff591e" />
          <path fill="#51524e" />
          <path fill="#ff591e" />
          <path fill="#51524e" />
          <path fill="#fdfdfa" />
          <rect x="-50" y="-50" width="100" height="100" fill="#191a18" />
        </svg>
      </div>
    )
  );
}
